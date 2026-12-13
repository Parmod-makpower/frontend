import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, ArrowDownLeft, ArrowUpRight, Plus, Download, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { getFGIMS, postFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { useAuth } from "../../context/AuthContext";
import { canManualMove, todayISO, fmt, dateLabel, exportRowsToCsv } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, inputClass, selectClass, btnSecondary, PageControls } from "../components/FGIMSUI";
import toast from "react-hot-toast";

const SOURCES = ["PURCHASE", "REJECTION", "REWORK", "PARTY", "PERSON", "OPENING", "ADJUSTMENT", "RETURN", "OTHER"];

const emptyLine = () => ({ id: Math.random().toString(36).slice(2), product_id: "", product_query: "", quantity: "" });

export default function LedgerPage() {
  const { user } = useAuth();
  const allow = canManualMove(user);

  const [rows, setRows] = useState([]);
  const [locations, setLocations] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [stockMap, setStockMap] = useState({});
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ location: "", source: "", direction: "", from_date: "", to_date: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Image 2 Sheet-Style Stock In / Out Entry State
  const [entryMeta, setEntryMeta] = useState({
    transaction_date: todayISO(),
    direction: "IN",
    source: "PURCHASE",
    location: "",
    party_name: "",
    reference: "",
    remarks: "",
  });
  const [lines, setLines] = useState([emptyLine(), emptyLine(), emptyLine(), emptyLine(), emptyLine()]);
  const [activeDropdownRow, setActiveDropdownRow] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [a, b, prodRes] = await Promise.all([
        getFGIMS("ledger", {
          ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
          page,
          page_size: 50,
        }),
        getFGIMS("locations"),
        getFGIMS("balances", { page_size: 2000 }).catch(() => null),
      ]);
      setRows(rowsOf(a));
      setCount(Number(a?.count || 0));
      const locRows = rowsOf(b);
      setLocations(locRows);
      setEntryMeta((m) => ({ ...m, location: m.location || (locRows[0] ? String(locRows[0].id) : "") }));

      // Extract unique products from stock balances for instant search
      const seen = new Map();
      for (const item of rowsOf(prodRes)) {
        if (item.product_id && !seen.has(item.product_id)) {
          seen.set(item.product_id, { id: item.product_id, name: item.product_name });
        }
      }
      setProductsList(Array.from(seen.values()));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Load location-wise live stock for Available Stock column
  useEffect(() => {
    if (!entryMeta.location) {
      setStockMap({});
      return;
    }
    getFGIMS("balances", { location: entryMeta.location, page_size: 2000 })
      .then((res) => {
        const map = {};
        for (const item of rowsOf(res)) {
          map[String(item.product_id)] = Number(item.quantity || 0);
        }
        setStockMap(map);
      })
      .catch(() => {});
  }, [entryMeta.location]);

  const updateLine = (idx, patch) => {
    setLines((prev) => prev.map((line, i) => (i === idx ? { ...line, ...patch } : line)));
  };

  const validItems = useMemo(
    () =>
      lines.filter((l) => Number(l.product_id) > 0 && Number(l.quantity) > 0 && Number.isInteger(Number(l.quantity))),
    [lines]
  );

  const formStatus = useMemo(() => {
    if (!entryMeta.location) return { label: "Select Location", ok: false };
    if (!validItems.length) return { label: "Enter Item & Qty", ok: false };
    return { label: `Ready (${validItems.length} items)`, ok: true };
  }, [entryMeta.location, validItems.length]);

  const submitBatch = async (e) => {
    e.preventDefault();
    if (!entryMeta.location) {
      toast.error("Select a warehouse location first");
      return;
    }
    if (!validItems.length) {
      toast.error("Select at least one product and enter a valid whole quantity");
      return;
    }

    setSaving(true);
    try {
      for (const item of validItems) {
        await postFGIMS("ledger", {
          product: Number(item.product_id),
          location: Number(entryMeta.location),
          direction: entryMeta.direction,
          quantity: Number(item.quantity),
          transaction_date: entryMeta.transaction_date,
          source: entryMeta.source,
          party_name: entryMeta.party_name,
          reference: entryMeta.reference,
          remarks: entryMeta.remarks,
        });
      }
      toast.success(`${validItems.length} stock ${entryMeta.direction} entries saved`);
      setLines([emptyLine(), emptyLine(), emptyLine(), emptyLine(), emptyLine()]);
      setEntryMeta((m) => ({ ...m, party_name: "", reference: "", remarks: "" }));
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const exportPage = () => {
    exportRowsToCsv(
      ["Date", "Product", "Location", "Type", "Quantity", "Source", "Party", "Reference"],
      rows.map((r) => [
        r.transaction_date,
        r.product_name,
        r.location_name,
        r.direction,
        r.signed_quantity,
        r.source,
        r.party_name || "",
        r.reference || "",
      ]),
      `fg-ims-ledger-p${page}.csv`
    );
  };

  return (
    <>
      <PageTitle
        eyebrow="STOCK IN / OUT & PURCHASE REGISTER"
        title="Stock In / Out & Ledger"
        subtitle="Record purchase inward, production stock, or manual outward entries and view complete movement history."
        actions={
          <>
            <button type="button" className={btnSecondary} onClick={load} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" className={btnSecondary} onClick={exportPage} disabled={!rows.length}>
              <Download size={13} /> Export CSV
            </button>
          </>
        }
      />

      {/* Image 2 Style Spreadsheet Stock In / Out Entry Panel */}
      {allow && (
        <form
          onSubmit={submitBatch}
          className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_350px] items-start rounded border border-slate-300 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
        >
          {/* Left: Item Entry Sheet */}
          <div className="overflow-visible rounded border border-slate-300">
            <div className="flex items-center justify-between border-b border-slate-300 bg-amber-300/80 px-3 py-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Stock Entry Sheet ({entryMeta.direction === "IN" ? "Purchase / Inward" : "Manual Outward"})
              </span>
              <button
                type="button"
                onClick={() => setLines((prev) => [...prev, emptyLine()])}
                className="inline-flex h-6 items-center gap-1 rounded border border-slate-700/20 bg-white/90 px-2 text-[11px] font-bold text-slate-800 hover:bg-white"
              >
                <Plus size={12} /> Add Row
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-amber-100/80 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                    <th className="w-12 border-r border-slate-300 px-2 py-2 text-center">Sno.</th>
                    <th className="border-r border-slate-300 px-3 py-2">Item Name (Search or ID)</th>
                    <th className="w-28 border-r border-slate-300 px-2.5 py-2 text-right">Qty</th>
                    <th className="w-32 border-r border-slate-300 px-2.5 py-2 text-right">Available Stock</th>
                    <th className="w-10 px-2 py-2 text-center" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lines.map((line, idx) => {
                    const q = line.product_query.trim().toLowerCase();
                    const matches = q
                      ? productsList
                          .filter(
                            (p) =>
                              p.name.toLowerCase().includes(q) || String(p.id) === q
                          )
                          .slice(0, 12)
                      : productsList.slice(0, 12);
                    const avail = line.product_id ? stockMap[String(line.product_id)] : undefined;

                    return (
                      <tr key={line.id} className={idx % 2 === 1 ? "bg-amber-50/30" : "bg-white"}>
                        <td className="border-r border-slate-200 px-2 py-1.5 text-center font-semibold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="relative border-r border-slate-200 px-2 py-1">
                          <input
                            value={line.product_query}
                            onFocus={() => setActiveDropdownRow(idx)}
                            onBlur={() => setTimeout(() => setActiveDropdownRow(null), 180)}
                            onChange={(e) => {
                              const val = e.target.value;
                              const exactId = /^\d+$/.test(val.trim()) ? val.trim() : "";
                              updateLine(idx, { product_query: val, product_id: exactId });
                              setActiveDropdownRow(idx);
                            }}
                            placeholder="Type item name or product ID..."
                            className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none"
                          />

                          {activeDropdownRow === idx && matches.length > 0 && (
                            <div className="absolute left-0 z-40 mt-1 max-h-52 w-80 overflow-y-auto rounded border border-slate-300 bg-white shadow-xl">
                              {matches.map((p) => (
                                <button
                                  type="button"
                                  key={p.id}
                                  onMouseDown={() => {
                                    updateLine(idx, { product_id: String(p.id), product_query: p.name });
                                    setActiveDropdownRow(null);
                                  }}
                                  className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-2.5 py-1.5 text-left text-xs hover:bg-blue-50"
                                >
                                  <span className="truncate font-semibold text-slate-800">{p.name}</span>
                                  <span className="shrink-0 font-mono text-[10px] text-slate-400">#{p.id}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="border-r border-slate-200 px-2 py-1">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(e) => updateLine(idx, { quantity: e.target.value })}
                            placeholder="0"
                            className="h-7 w-full rounded border border-slate-200 bg-white px-2 text-right text-xs font-extrabold text-slate-900 tabular-nums focus:border-blue-600 outline-none"
                          />
                        </td>
                        <td className="border-r border-slate-200 px-2.5 py-1.5 text-right font-bold text-slate-700 tabular-nums">
                          {avail !== undefined ? fmt(avail) : "—"}
                        </td>
                        <td className="px-1.5 py-1 text-center">
                          {lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-slate-400 hover:text-rose-600"
                              title="Remove row"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Control Parameters & Orange Submit Button (Matching Image 2) */}
          <div className="space-y-3">
            <div
              className={`flex items-center justify-between rounded px-3 py-2 text-xs font-extrabold text-white ${
                formStatus.ok ? "bg-emerald-600" : "bg-rose-600"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {formStatus.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {formStatus.label}
              </span>
              <span className="uppercase text-[10px] tracking-wider opacity-90">{entryMeta.direction}</span>
            </div>

            <div className="divide-y divide-slate-200 rounded border border-slate-300">
              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  Date
                </div>
                <input
                  type="date"
                  required
                  value={entryMeta.transaction_date}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, transaction_date: e.target.value }))}
                  className="h-8 w-full px-2.5 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  Nature
                </div>
                <select
                  value={entryMeta.direction}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, direction: e.target.value }))}
                  className="h-8 w-full px-2 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="IN">In (Stock IN +)</option>
                  <option value="OUT">Out (Stock OUT -)</option>
                </select>
              </div>

              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  Source Type
                </div>
                <select
                  value={entryMeta.source}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, source: e.target.value }))}
                  className="h-8 w-full px-2 text-xs font-semibold text-slate-800 outline-none"
                >
                  {SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  Location
                </div>
                <select
                  required
                  value={entryMeta.location}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, location: e.target.value }))}
                  className="h-8 w-full px-2 text-xs font-semibold text-slate-800 outline-none"
                >
                  <option value="">Select location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  {entryMeta.direction === "IN" ? "Received From" : "Issued To"}
                </div>
                <input
                  value={entryMeta.party_name}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, party_name: e.target.value }))}
                  placeholder="Dept / Supplier / Party..."
                  className="h-8 w-full px-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-[115px_1fr] items-center">
                <div className="bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 border-r border-slate-300">
                  Challan / Ref
                </div>
                <input
                  value={entryMeta.reference}
                  onChange={(e) => setEntryMeta((s) => ({ ...s, reference: e.target.value }))}
                  placeholder="Invoice / GRN / Slip no."
                  className="h-8 w-full px-2.5 text-xs text-slate-800 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !formStatus.ok}
              className="flex h-10 w-full items-center justify-center rounded bg-amber-500 px-4 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving entries..." : "Submit"}
            </button>
          </div>
        </form>
      )}

      {/* Historical Stock Ledger Register */}
      <Panel
        title={`Ledger entries · ${fmt(count)}`}
        subtitle="Filter movements by location, source, direction, or date range"
        action={
          hasFilters && (
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setFilters({ location: "", source: "", direction: "", from_date: "", to_date: "" });
              }}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Reset all filters
            </button>
          )
        }
      >
        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <select
            className={selectClass}
            value={filters.location}
            onChange={(e) => {
              setPage(1);
              setFilters((s) => ({ ...s, location: e.target.value }));
            }}
          >
            <option value="">All locations</option>
            {locations.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.source}
            onChange={(e) => {
              setPage(1);
              setFilters((s) => ({ ...s, source: e.target.value }));
            }}
          >
            <option value="">All sources</option>
            {SOURCES.concat(["DISPATCH", "TRANSFER"]).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.direction}
            onChange={(e) => {
              setPage(1);
              setFilters((s) => ({ ...s, direction: e.target.value }));
            }}
          >
            <option value="">Direction: IN &amp; OUT</option>
            <option value="IN">IN only</option>
            <option value="OUT">OUT only</option>
          </select>
          <input
            type="date"
            aria-label="From date"
            className={inputClass}
            value={filters.from_date}
            onChange={(e) => {
              setPage(1);
              setFilters((s) => ({ ...s, from_date: e.target.value }));
            }}
          />
          <input
            type="date"
            aria-label="To date"
            className={inputClass}
            value={filters.to_date}
            onChange={(e) => {
              setPage(1);
              setFilters((s) => ({ ...s, to_date: e.target.value }));
            }}
          />
        </div>

        {error ? (
          <ErrorState error={error} onRetry={load} />
        ) : loading ? (
          <Spinner label="Loading stock ledger..." />
        ) : (
          <>
            <DataTable
              compact
              rows={rows}
              empty="No stock movements match these filters"
              columns={[
                { key: "transaction_date", label: "Date", render: dateLabel, nowrap: true },
                {
                  key: "product_name",
                  label: "Product",
                  render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                },
                { key: "location_name", label: "Location", nowrap: true },
                {
                  key: "direction",
                  label: "Type",
                  nowrap: true,
                  render: (v) => (
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        v === "IN"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-rose-200 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {v === "IN" ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                      {v}
                    </span>
                  ),
                },
                {
                  key: "signed_quantity",
                  label: "Qty",
                  align: "right",
                  render: (v) => (
                    <b className={`font-extrabold ${Number(v) < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                      {fmt(v)}
                    </b>
                  ),
                },
                {
                  key: "source",
                  label: "Source",
                  nowrap: true,
                  render: (v) => (
                    <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {v}
                    </span>
                  ),
                },
                { key: "party_name", label: "Party / Dept" },
                { key: "reference", label: "Reference" },
              ]}
            />
            <PageControls page={page} setPage={setPage} count={count} pageSize={50} loading={loading} />
          </>
        )}
      </Panel>
    </>
  );
}