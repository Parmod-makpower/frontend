import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search, PackageX, Boxes, ClipboardList, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getFGIMS, refreshFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import { fmt, exportRowsToCsv, todayISO, daysAgoISO } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, btnPrimary, btnSecondary, inputClass, PageControls, DataTable } from "../components/FGIMSUI";
import { TrendChart, HorizontalBars } from "../components/Charts";
import { useAuth } from "../../context/AuthContext";
import { roleOf } from "../components/fgimsUtils";

const PAGE_SIZE = 50;
const PRESETS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "custom", label: "Custom Range" },
];

export default function NotInStockPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const [period, setPeriod] = useState("today");
  const [from, setFrom] = useState(daysAgoISO(0));
  const [to, setTo] = useState(todayISO());
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const params = useMemo(() => ({
    period, page, page_size: PAGE_SIZE,
    ...(period === "custom" ? { from_date: from, to_date: to } : {}),
  }), [period, page, from, to]);

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true); setError("");
    try {
      const result = await (force ? refreshFGIMS : getFGIMS)("notInStock", params);
      setData(result);
      setRows(rowsOf(result));
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [params]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);
  const summary = data?.summary || {};
  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => [row.crm_order_code, row.source_order_id, row.party_name, row.party_id, row.crm_user_name, row.product_name, row.product_id]
      .filter(Boolean).join(" ").toLowerCase().includes(term));
  }, [rows, search]);

  const exportCsv = () => exportRowsToCsv(
    ["Date", "Order", "Source Order", "Party", "Party ID", "CRM", "Product", "Product ID", "Original Qty", "Dispatched Qty", "Not In Stock Qty"],
    filteredRows.map(r => [r.dispatch_date, r.crm_order_code, r.source_order_id, r.party_name, r.party_id, r.crm_user_name, r.product_name, r.product_id, r.original_quantity, r.dispatched_quantity, r.remaining_quantity]),
    `fg-ims-not-in-stock-${period}-page-${page}.csv`
  );

  const columns = [
    { key: "dispatch_date", label: "Dispatch Date", render: (_, r) => r.dispatch_date ? new Date(`${r.dispatch_date}T00:00:00`).toLocaleDateString("en-IN") : "—" },
    { key: "crm_order_code", label: "CRM Order", render: (_, r) => <span className="font-bold text-blue-700">{r.crm_order_code}</span> },
    { key: "source_order_id", label: "Source Order" },
    { key: "party_name", label: "Party", render: (_, r) => <div><div className="font-semibold">{r.party_name}</div><div className="text-[10px] text-slate-400">Party ID: {r.party_id}</div></div> },
    { key: "product_name", label: "Product", render: (_, r) => <div><div className="font-semibold">{r.product_name}</div><div className="text-[10px] text-slate-400">Product ID: {r.product_id}</div></div> },
    { key: "original_quantity", label: "Order Qty", align: "right", render: v => fmt(v) },
    { key: "dispatched_quantity", label: "Dispatched", align: "right", render: v => fmt(v) },
    { key: "remaining_quantity", label: "Not In Stock", align: "right", render: v => <b className="text-orange-700">{fmt(v)}</b> },
    { key: "crm_user_name", label: "CRM" },
  ];

  return <>
    <PageTitle eyebrow="PENDING DISPATCH INTELLIGENCE" title="Not In Stock"
      subtitle="One flat row per item with a remaining balance, dated by its latest dispatch entry. Orders with no dispatch entry are excluded."
      actions={<><button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13} className={loading ? "animate-spin" : ""}/> Refresh</button><button type="button" className={btnSecondary} onClick={exportCsv} disabled={!filteredRows.length}><Download size={13}/> Export Page</button></>} />

    <Panel title="Report Filters" subtitle="Date presets use the dispatch-entry date. Search filters the loaded rows locally without another API request.">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[180px] text-[11px] font-semibold text-slate-600">Date Range<select value={period} onChange={e => { setPeriod(e.target.value); setPage(1); }} className={`${inputClass} mt-1`}>
          {PRESETS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select></label>
        {period === "custom" && <><label className="text-[11px] font-semibold text-slate-600">From<input type="date" value={from} onChange={e => { setFrom(e.target.value); setPage(1); }} className={`${inputClass} mt-1`}/></label><label className="text-[11px] font-semibold text-slate-600">To<input type="date" value={to} onChange={e => { setTo(e.target.value); setPage(1); }} className={`${inputClass} mt-1`}/></label></>}
        <form onSubmit={e => { e.preventDefault(); setSearch(searchInput.trim()); }} className="flex min-w-[240px] flex-1 gap-2 sm:max-w-xl">
          <div className="relative flex-1"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Order / Party ID / Product ID / name..." className={`${inputClass} pl-7`}/></div>
          <button className={btnPrimary}><Search size={13}/> Search</button>
        </form>
      </div>
    </Panel>

    {error && <div className="mt-3"><ErrorState error={error} onRetry={load}/></div>}
    {loading ? <Spinner label="Loading outstanding items..."/> : <>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Pending Quantity" value={fmt(summary.pending_quantity)} note="Units not yet dispatched" icon={PackageX} tone="orange"/>
        <Metric label="Pending Items" value={fmt(summary.pending_lines)} note="Outstanding item lines" icon={Boxes} tone="blue"/>
        <Metric label="Pending Orders" value={fmt(summary.pending_orders)} note="Orders with pending items" icon={ClipboardList} tone="violet"/>
        <Metric label="Affected Parties" value={fmt(summary.pending_parties)} note="Parties with pending quantity" icon={Users} tone="amber"/>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Outstanding Quantity by Date"><TrendChart rows={data?.trend || []} valueKey="pending_quantity"/></Panel>
        <Panel title="Top Pending Products"><HorizontalBars rows={data?.products || []} labelKey="product__product_name" valueKey="pending_quantity" tone="orange" limit={10}/></Panel>
        {admin && <Panel title="Pending Work by CRM"><HorizontalBars rows={data?.crms || []} labelKey="inbox_order__crm_order__crm_user__name" valueKey="pending_quantity" tone="blue" limit={10}/></Panel>}
      </div>
      <Panel className="mt-4" title={`Not In Stock Register · ${fmt(filteredRows.length)} visible rows`} subtitle="Flat, paginated item register — no nested order cards.">
        <DataTable columns={columns} rows={filteredRows} empty="No outstanding items for this filter." compact />
        <PageControls page={page} setPage={setPage} count={Number(data?.count || 0)} pageSize={PAGE_SIZE} loading={loading}/>
      </Panel>
    </>}
  </>;
}
