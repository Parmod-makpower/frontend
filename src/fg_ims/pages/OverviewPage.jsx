import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Boxes,
  ClipboardList,
  Users,
  RefreshCw,
  Truck,
  PackageCheck,
  PackageX,
  ArrowRight,
  Search,
  Filter,
  Download,
  X,
  Calendar,
  ChevronDown,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { getFGIMS, refreshFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { Metric, PageTitle, Panel, Spinner, ErrorState, DataTable, btnSecondary, inputClass, selectClass } from "../components/FGIMSUI";
import { HorizontalBars, TrendChart } from "../components/Charts";
import { daysAgoISO, todayISO, fmt, dateLabel, canDispatch, roleOf, exportRowsToCsv } from "../components/fgimsUtils";
import { useAuth } from "../../context/AuthContext";

const rangeStart = (n) => daysAgoISO(n - 1);

const PRESET_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "custom", label: "Custom" },
];

export default function OverviewPage() {
  const { user } = useAuth();
  const crm = roleOf(user) === "CRM";
  const [preset, setPreset] = useState("last_30_days");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const dateMenuRef = useRef(null);

  const [from, setFrom] = useState(rangeStart(30));
  const [to, setTo] = useState(todayISO());

  // Working Overview Filters
  const [selectedCrm, setSelectedCrm] = useState("");
  const [quickFilter, setQuickFilter] = useState("");

  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [parties, setParties] = useState([]);
  const [crms, setCrms] = useState([]);
  const [trend, setTrend] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dateMenuRef.current && !dateMenuRef.current.contains(e.target)) {
        setDateMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const chooseRange = (value) => {
    setPreset(value);
    setDateMenuOpen(false);
    const today = todayISO();
    if (value === "today") setFrom(today);
    else if (value === "yesterday") setFrom(daysAgoISO(1));
    else if (value === "last_7_days") setFrom(daysAgoISO(6));
    else if (value === "last_30_days") setFrom(daysAgoISO(29));
    if (value !== "custom") setTo(value === "yesterday" ? daysAgoISO(1) : today);
  };

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    setError("");
    try {
      const params = { from_date: from, to_date: to };
      const [dashboard, crmRes, dispatchRes] = await Promise.all([
        (force ? refreshFGIMS : getFGIMS)("dashboard", params),
        !crm ? (force ? refreshFGIMS : getFGIMS)("crms", params).catch(() => null) : Promise.resolve(null),
        (force ? refreshFGIMS : getFGIMS)("dispatches", { ...params, page_size: 200 }).catch(() => null),
      ]);

      setData(dashboard?.summary || {});
      setProducts(rowsOf(dashboard?.products || []));
      setParties(rowsOf(dashboard?.parties || []));
      const crmList = rowsOf(crmRes).length ? rowsOf(crmRes) : rowsOf(dashboard?.crms || []);
      setCrms(crmList.map((c) => ({ ...c, _filter_id: String(c.crm_user_id ?? c.dispatch__order__crm_user_id ?? c.id ?? "") })));
      setTrend(rowsOf(dashboard?.trend || []));

      const dispatchRows = rowsOf(dispatchRes) || rowsOf(dashboard?.dispatches || []);
      setDispatches(dispatchRows);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [from, to, crm]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  const selectedCrmObj = useMemo(
    () => crms.find((c) => String(c._filter_id ?? c.dispatch__order__crm_user_id ?? c.crm_user_id ?? c.id) === selectedCrm),
    [crms, selectedCrm]
  );

  const selectedCrmName = useMemo(() => {
    if (!selectedCrmObj) return "";
    return String(
      selectedCrmObj.dispatch__order__crm_user__name ||
        selectedCrmObj.crm_name ||
        selectedCrmObj.dispatch__order__crm_user__user_id ||
        ""
    )
      .trim()
      .toLowerCase();
  }, [selectedCrmObj]);

  const term = quickFilter.trim().toLowerCase();

  // Flatten all dispatch lines and apply both CRM filter & Quick Filter accurately
  const filteredLines = useMemo(() => {
    const flat = dispatches.flatMap((d) =>
      (d.items || []).map((i) => ({
        ...i,
        dispatch_date: d.dispatch_date,
        party_name: d.party_name,
        location_name: d.location_name,
        order_id: d.order_id || d.order || d.verified_order_id || d.dispatch_search_id,
        crm_user_id: String(d.crm_user_id ?? d.order__crm_user_id ?? ""),
        crm_name: String(d.crm_name ?? d.order__crm_user__name ?? "").toLowerCase(),
      }))
    );

    return flat.filter((row) => {
      if (selectedCrm) {
        const idMatch = row.crm_user_id && row.crm_user_id === selectedCrm;
        const nameMatch = selectedCrmName && row.crm_name && row.crm_name.includes(selectedCrmName);
        if (!idMatch && !nameMatch) return false;
      }
      if (term) {
        const hay = [row.party_name, row.product_name, row.location_name, row.order_id, row.crm_name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [dispatches, selectedCrm, selectedCrmName, term]);

  const isFiltered = Boolean(term || selectedCrm);

  // Recompute KPI metrics live when filtered
  const activeSummary = useMemo(() => {
    if (!isFiltered) return data || {};
    const totalQty = filteredLines.reduce((acc, r) => acc + Number(r.quantity || 0), 0);
    const uniqueOrders = new Set(filteredLines.map((r) => r.order_id).filter(Boolean)).size;
    const uniqueParties = new Set(filteredLines.map((r) => r.party_name).filter(Boolean)).size;
    const uniqueProducts = new Set(filteredLines.map((r) => r.product_name).filter(Boolean)).size;
    return {
      dispatch_quantity: totalQty,
      dispatch_lines: filteredLines.length,
      orders: uniqueOrders,
      parties: uniqueParties,
      products: uniqueProducts,
    };
  }, [isFiltered, data, filteredLines]);

  const filteredProducts = useMemo(() => {
    if (!isFiltered) return products;
    const map = new Map();
    for (const r of filteredLines) {
      const key = r.product_name || "Unknown";
      const prev = map.get(key) || { product__product_name: key, dispatch_quantity: 0, parties: new Set() };
      prev.dispatch_quantity += Number(r.quantity || 0);
      if (r.party_name) prev.parties.add(r.party_name);
      map.set(key, prev);
    }
    return Array.from(map.values())
      .map((x) => ({
        product__product_name: x.product__product_name,
        dispatch_quantity: x.dispatch_quantity,
        party_count: x.parties.size,
      }))
      .sort((a, b) => b.dispatch_quantity - a.dispatch_quantity);
  }, [isFiltered, products, filteredLines]);

  const filteredParties = useMemo(() => {
    if (!isFiltered) return parties;
    const map = new Map();
    for (const r of filteredLines) {
      const key = r.party_name || "Unknown";
      const prev = map.get(key) || { dispatch__party_name: key, dispatch_quantity: 0, orders: new Set() };
      prev.dispatch_quantity += Number(r.quantity || 0);
      if (r.order_id) prev.orders.add(r.order_id);
      map.set(key, prev);
    }
    return Array.from(map.values())
      .map((x) => ({
        dispatch__party_name: x.dispatch__party_name,
        dispatch_quantity: x.dispatch_quantity,
        order_count: x.orders.size,
      }))
      .sort((a, b) => b.dispatch_quantity - a.dispatch_quantity);
  }, [isFiltered, parties, filteredLines]);

  const recent = useMemo(() => filteredLines.slice(0, 12), [filteredLines]);

  const peakDay = useMemo(() => {
    if (!trend.length) return 0;
    return Math.max(...trend.map((x) => Number(x.dispatch_quantity || 0)));
  }, [trend]);

  const avgDaily = useMemo(() => {
    if (!trend.length) return 0;
    const sum = trend.reduce((acc, x) => acc + Number(x.dispatch_quantity || 0), 0);
    return Math.round(sum / trend.length);
  }, [trend]);

  const exportOverviewSummary = () => {
    exportRowsToCsv(
      ["Metric", "Value", "From Date", "To Date"],
      [
        ["Dispatch Quantity", activeSummary?.dispatch_quantity ?? 0, from, to],
        ["Dispatch Entries", activeSummary?.dispatch_lines ?? 0, from, to],
        ["Orders Served", activeSummary?.orders ?? 0, from, to],
        ["Parties Served", activeSummary?.parties ?? 0, from, to],
        ["Products Moved", activeSummary?.products ?? 0, from, to],
      ],
      `fg-ims-overview-${from}-to-${to}.csv`
    );
  };

  const currentPresetLabel = PRESET_OPTIONS.find((p) => p.value === preset)?.label || "Last 30 Days";

  return (
    <>
      <PageTitle
        eyebrow={crm ? "CRM WORKSPACE · OVERVIEW" : "BUSINESS INTELLIGENCE · OVERVIEW"}
        title={crm ? "My dispatch overview" : "FG IMS Overview"}
        subtitle={
          crm
            ? "Track your assigned party dispatches, top products, and pending movements."
            : "Dispatch performance, party activity, and product movement across the selected period."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Image 3 Style Calendar Dropdown */}
            <div className="relative" ref={dateMenuRef}>
              <button
                type="button"
                onClick={() => setDateMenuOpen((v) => !v)}
                className="inline-flex h-8 items-center gap-2 rounded border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50"
              >
                <Calendar size={14} className="text-slate-500" />
                <span>{currentPresetLabel}</span>
                <ChevronDown size={13} className="text-slate-400" />
              </button>

              {dateMenuOpen && (
                <div className="absolute right-0 z-40 mt-1 w-44 overflow-hidden rounded border border-slate-300 bg-white shadow-lg">
                  {PRESET_OPTIONS.map((opt) => {
                    const active = preset === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => chooseRange(opt.value)}
                        className={`flex w-full items-center px-3 py-2 text-left text-xs font-medium transition ${
                          active
                            ? "bg-blue-600 text-white font-semibold"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {preset === "custom" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className={`${inputClass} w-auto`}
                />
                <span className="text-[11px] text-slate-400">to</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className={`${inputClass} w-auto`}
                />
              </div>
            )}

            <button type="button" className={btnSecondary} onClick={exportOverviewSummary} disabled={!data}>
              <Download size={13} /> Export
            </button>

            {/* Blue Primary Refresh Button matching Image 3 */}
            <button
              type="button"
              onClick={() => load(true)}
              disabled={loading}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        }
      />

      {/* Working Quick Filter & All CRMs Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Filter size={12} /> Quick filter
          </span>
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={quickFilter}
              onChange={(e) => setQuickFilter(e.target.value)}
              placeholder="Search party, product, order or location..."
              className={`${inputClass} pl-7 pr-7`}
            />
            {quickFilter && (
              <button
                type="button"
                onClick={() => setQuickFilter("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {!crm && (
            <select
              value={selectedCrm}
              onChange={(e) => setSelectedCrm(e.target.value)}
              className={`${selectClass} w-auto min-w-[175px]`}
              aria-label="Filter by CRM"
            >
              <option value="">All CRMs ({crms.length})</option>
              {crms.map((c, idx) => {
                const cid = String(c._filter_id ?? c.dispatch__order__crm_user_id ?? c.crm_user_id ?? c.id ?? idx);
                const cname =
                  c.dispatch__order__crm_user__name ||
                  c.crm_name ||
                  c.dispatch__order__crm_user__user_id ||
                  `CRM #${cid}`;
                return (
                  <option key={cid} value={cid}>
                    {cname}
                  </option>
                );
              })}
            </select>
          )}

          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setQuickFilter("");
                setSelectedCrm("");
              }}
              className="rounded border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="text-[11px] text-slate-400 tabular-nums">
          Range: <b className="font-semibold text-slate-600">{dateLabel(from)}</b> –{" "}
          <b className="font-semibold text-slate-600">{dateLabel(to)}</b>
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorState error={error} onRetry={load} />
        </div>
      )}

      {loading && !data ? (
        <Spinner label="Loading FG IMS overview..." />
      ) : (
        <>
          {/* 5-Column KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <Metric
              label="Dispatch quantity"
              value={fmt(activeSummary?.dispatch_quantity)}
              badge={`${fmt(avgDaily)}/day`}
              note={isFiltered ? "filtered total" : "avg active day"}
              icon={PackageCheck}
              tone="blue"
            />
            <Metric
              label="Dispatch entries"
              value={fmt(activeSummary?.dispatch_lines)}
              note="Product lines dispatched"
              icon={ClipboardList}
              tone="violet"
            />
            <Metric
              label="Orders served"
              value={fmt(activeSummary?.orders)}
              note="Unique verified orders"
              icon={Truck}
              tone="orange"
            />
            <Metric
              label={crm ? "Assigned parties" : "Parties served"}
              value={fmt(activeSummary?.parties)}
              note="Active party accounts"
              icon={Users}
              tone="green"
            />
            <Metric
              label="Products moved"
              value={fmt(activeSummary?.products)}
              note="Distinct SKUs dispatched"
              icon={Boxes}
              tone="amber"
            />
          </div>

          {/* Trend Chart + Top Products */}
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_0.95fr]">
            <Panel
              title="Dispatch volume trend"
              subtitle={`Daily dispatched units · ${trend.length} active days`}
              action={
                <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-[2px] bg-blue-600" />
                    Units
                  </span>
                  <span>
                    Peak: <b className="text-slate-800">{fmt(peakDay)}</b>
                  </span>
                </div>
              }
            >
              <TrendChart rows={trend} valueKey="dispatch_quantity" labelKey="date" />
            </Panel>

            <Panel
              title="Top moving products"
              subtitle={isFiltered ? "Filtered view" : "Ranked by dispatched units"}
              action={
                <NavLink
                  to="/fg-ims/reports"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Full report <ArrowRight size={12} />
                </NavLink>
              }
            >
              <HorizontalBars
                rows={filteredProducts}
                labelKey="product__product_name"
                valueKey="dispatch_quantity"
                secondaryKey="party_count"
                secondaryLabel="parties"
                limit={7}
                tone="blue"
              />
            </Panel>
          </div>

          {/* Party Performance + CRM Leaderboard */}
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <Panel
              title="Party performance"
              subtitle={isFiltered ? "Filtered view" : "Top parties by dispatched units"}
              action={
                <NavLink
                  to="/fg-ims/reports"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                >
                  All parties <ArrowRight size={12} />
                </NavLink>
              }
            >
              <HorizontalBars
                rows={filteredParties}
                labelKey="dispatch__party_name"
                valueKey="dispatch_quantity"
                secondaryKey="order_count"
                secondaryLabel="orders"
                limit={8}
                tone="orange"
              />
            </Panel>

            {!crm ? (
              <Panel
                title="CRM dispatch leaderboard"
                subtitle="Click any CRM row to filter dashboard metrics & dispatches"
                action={
                  selectedCrm && (
                    <button
                      type="button"
                      onClick={() => setSelectedCrm("")}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      Clear selection
                    </button>
                  )
                }
              >
                {crms.length ? (
                  <div className="max-h-[300px] divide-y divide-slate-100 overflow-y-auto pr-1">
                    {crms.slice(0, 25).map((r, i) => {
                      const idStr = String(r.dispatch__order__crm_user_id ?? r.crm_user_id ?? r.id ?? "");
                      const isSelected = selectedCrm && selectedCrm === idStr;
                      const maxVal = Math.max(1, Number(crms[0]?.dispatch_quantity || 0));
                      const pct = Math.max(2, (Number(r.dispatch_quantity || 0) / maxVal) * 100);
                      return (
                        <button
                          type="button"
                          key={idStr || i}
                          onClick={() => setSelectedCrm(isSelected ? "" : idStr)}
                          className={`flex w-full items-center gap-2.5 rounded px-2 py-2 text-left transition ${
                            isSelected ? "bg-blue-50/90 ring-1 ring-blue-200" : "hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded text-[11px] font-extrabold tabular-nums ${
                              i === 0
                                ? "bg-amber-100 text-amber-800 border border-amber-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <b className="truncate font-semibold text-slate-800">
                                {r.dispatch__order__crm_user__name ||
                                  r.crm_name ||
                                  r.dispatch__order__crm_user__user_id ||
                                  "CRM"}
                              </b>
                              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                                <span className="text-[10px] text-slate-400">
                                  {fmt(r.orders)} ord · {fmt(r.parties)} pty
                                </span>
                                <b className="font-bold text-slate-900">{fmt(r.dispatch_quantity)}</b>
                              </div>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-[2px] bg-slate-100">
                              <div className="h-full rounded-[2px] bg-emerald-600" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-10 text-center text-xs text-slate-400">No CRM dispatch data in this period.</p>
                )}
              </Panel>
            ) : (
              <Panel title="Quick workspace shortcuts" subtitle="Jump directly to daily tasks">
                <div className="grid gap-2">
                  {canDispatch(user) && (
                    <QuickLink
                      to="/fg-ims/dispatch"
                      icon={Truck}
                      title="Dispatch order"
                      detail="Search CRM verified order and record dispatch"
                    />
                  )}
                  <QuickLink
                    to="/fg-ims/ledger"
                    icon={Activity}
                    title="Stock In / Out"
                    detail="Record a simple IN / OUT entry"
                  />
                  <QuickLink
                    to="/fg-ims/not-in-stock"
                    icon={PackageX}
                    title="Not In Stock"
                    detail="Review CRM order quantities still pending dispatch"
                  />
                  <QuickLink
                    to="/fg-ims/sampling"
                    icon={PackageCheck}
                    title="Sampling opportunities"
                    detail="See mapped sample items pending for your parties"
                  />
                </div>
              </Panel>
            )}
          </div>

          {/* Latest Dispatch Activity + Quick Links */}
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_0.5fr]">
            <Panel
              title="Latest dispatch activity"
              subtitle="Recent dispatched product lines in selected period"
              action={
                <NavLink
                  to="/fg-ims/dispatch-history"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Open register <ArrowRight size={12} />
                </NavLink>
              }
            >
              <DataTable
                compact
                rows={recent}
                empty="No dispatches match the current filter"
                columns={[
                  { key: "dispatch_date", label: "Date", render: dateLabel, nowrap: true },
                  { key: "order_id", label: "Order ID", render: (v) => <b className="text-slate-800">{v || "—"}</b>, nowrap: true },
                  { key: "party_name", label: "Party" },
                  { key: "product_name", label: "Product" },
                  {
                    key: "quantity",
                    label: "Qty",
                    align: "right",
                    render: (v) => <b className="font-bold text-slate-900">{fmt(v)}</b>,
                  },
                  { key: "location_name", label: "Location", nowrap: true },
                ]}
              />
            </Panel>

            <Panel title="Quick actions" subtitle="Direct operational routes">
              <div className="grid gap-2">
                {canDispatch(user) && (
                  <QuickLink
                    to="/fg-ims/dispatch"
                    icon={Truck}
                    title="Dispatch order"
                    detail="Pick verified order & send items"
                  />
                )}
                <QuickLink
                  to="/fg-ims/ledger"
                  icon={Activity}
                  title="Stock In / Out"
                  detail="Record IN / OUT entries and write to sheet"
                />
                <QuickLink
                  to="/fg-ims/dispatch-history"
                  icon={ClipboardList}
                  title="Dispatch register"
                  detail="Full searchable dispatch history"
                />
              </div>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}

function QuickLink({ to, icon: Icon, title, detail }) {
  return (
    <NavLink
      to={to}
      className="group flex items-center gap-2.5 rounded border border-slate-200 bg-slate-50/40 p-2.5 transition hover:border-blue-300 hover:bg-blue-50/40"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded border border-slate-200 bg-white text-slate-600 group-hover:border-blue-200 group-hover:text-blue-600">
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-xs font-bold text-slate-800 group-hover:text-blue-700">{title}</b>
        <small className="block truncate text-[10px] text-slate-500">{detail}</small>
      </span>
      <ArrowRight size={13} className="shrink-0 text-slate-300 group-hover:text-blue-600" />
    </NavLink>
  );
}