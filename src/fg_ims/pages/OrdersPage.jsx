import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ClipboardList, PackageCheck, PackageX, IndianRupee, RefreshCw, Search } from "lucide-react";
import { getFGIMS, refreshFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import { fmt, todayISO, daysAgoISO } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, PageControls, btnSecondary, btnPrimary, inputClass, DataTable } from "../components/FGIMSUI";
import { OrdersCombinedChart, HorizontalBars } from "../components/Charts";

const PAGE_SIZE = 50;
const money = value => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function OrdersPage() {
  const [period, setPeriod] = useState("last_30_days");
  const [from, setFrom] = useState(daysAgoISO(29));
  const [to, setTo] = useState(todayISO());
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true); setError("");
    try {
      const result = await (force ? refreshFGIMS : getFGIMS)("ordersReport", {
        page, page_size: PAGE_SIZE,
        ...(period === "custom" ? { from_date: from, to_date: to } : { period }),
      });
      setData(result);
      setRows(rowsOf(result));
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [page, period, from, to]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);
  const summary = data?.summary || {};
  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => [row.item_name, row.party_name, row.crm_name, row.order_number, row.source_order_id, row.product_id, row.crm_order_id]
      .filter(Boolean).join(" ").toLowerCase().includes(term));
  }, [rows, search]);

  return <>
    <PageTitle eyebrow="CRM VERIFIED ORDER INTELLIGENCE" title="CRM Orders"
      subtitle="CRM users see their assigned orders; ADMIN sees all CRM orders. Order quantity, dispatch progress and pending balance are calculated from FG IMS dispatch entries."
      actions={<button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13} className={loading?"animate-spin":""}/> Refresh</button>}/>
    <Panel title="Order Filters" subtitle="Date presets filter by CRM verified order date (not dispatch date). Search filters the loaded page locally; date range is sent to the server.">
      <form onSubmit={e=>{e.preventDefault();setSearch(input.trim());}} className="grid gap-2 sm:grid-cols-[minmax(200px,1fr)_160px_150px_150px_auto]">
        <div className="relative"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Search party / item / order ID..." className={`${inputClass} pl-7`}/></div>
        <select value={period} onChange={e=>{setPeriod(e.target.value);setPage(1);}} className={inputClass} aria-label="CRM verified order date range">
          <option value="today">Today</option><option value="yesterday">Yesterday</option><option value="last_7_days">Last 7 Days</option><option value="last_30_days">Last 30 Days</option><option value="custom">Custom</option>
        </select>
        {period === "custom" && <>
          <label className="text-[10px] font-semibold text-slate-500">From<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(1);}} className={`${inputClass} mt-1`}/></label>
          <label className="text-[10px] font-semibold text-slate-500">To<input type="date" value={to} onChange={e=>{setTo(e.target.value);setPage(1);}} className={`${inputClass} mt-1`}/></label>
        </>}
        <button className={btnPrimary}><Search size={13}/> Apply</button>
      </form>
    </Panel>
    {error && <div className="mt-3"><ErrorState error={error} onRetry={load}/></div>}
    {loading ? <div className="mt-4 rounded border border-slate-200 bg-white p-8"><Spinner label="Loading CRM order report..."/></div> : <>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Order Lines" value={fmt(summary.item_lines)} note={`${fmt(summary.orders)} verified orders`} icon={ClipboardList} tone="blue"/>
        <Metric label="Ordered Quantity" value={fmt(summary.total_quantity)} note="Total CRM ordered units" icon={PackageCheck} tone="violet"/>
        <Metric label="Dispatched Quantity" value={fmt(summary.dispatched_quantity)} note="Units dispatched from FG IMS" icon={PackageCheck} tone="green"/>
        <Metric label="Not In Stock Balance" value={fmt(Math.max(0,Number(summary.balance_quantity||0)))} note="Remaining units to dispatch" icon={PackageX} tone="orange"/>
        <Metric label="Order Amount" value={money(summary.total_amount)} note={`${fmt(summary.parties)} parties`} icon={IndianRupee} tone="amber"/>
      </div>
      <div className="mt-4 grid gap-3 xl:grid-cols-2">
        <Panel title="Order & Dispatch Overview" subtitle="One combined daily graph comparing ordered, dispatched and not-in-stock quantities"><OrdersCombinedChart rows={data?.trend||[]}/></Panel>
        <Panel title="Top Parties · Pending Quantity" subtitle="Parties with the highest outstanding units"><HorizontalBars rows={data?.parties||[]} labelKey="party_name" valueKey="balance_quantity" secondaryKey="orders" secondaryLabel="orders" tone="orange" limit={10}/></Panel>
      </div>
      <Panel className="mt-4" title={`CRM Order Register · ${fmt(filteredRows.length)} visible item lines`} subtitle="Each row is one CRM verified order item. Balance = ordered quantity − cumulative dispatch quantity.">
        <DataTable
          compact
          rows={filteredRows}
          empty="No CRM verified orders found for this filter."
          columns={[
            { key: "item_name", label: "Item", render: (v, row) => <div><b className="text-slate-800">{v}</b><div className="text-[10px] text-slate-400">Product #{row.product_id}</div></div> },
            { key: "quantity", label: "Qty", align: "right", render: v => fmt(v) },
            { key: "amount", label: "Amount", align: "right", render: v => money(v) },
            { key: "date", label: "Date", nowrap: true },
            { key: "party_name", label: "Party", render: (v, row) => <div><b>{v}</b><div className="text-[10px] text-slate-400">{row.crm_name}</div></div> },
            { key: "dispatched_quantity", label: "Dispatched", align: "right", render: v => <b className="text-emerald-700">{fmt(v)}</b> },
            { key: "remarks", label: "Remarks / Timestamp", render: (v, row) => <div className="max-w-[220px]"><div className="truncate" title={v || "—"}>{v || "—"}</div><div className="whitespace-nowrap text-[10px] text-slate-400">{row.timestamp ? new Date(row.timestamp).toLocaleString("en-IN") : "—"}</div></div> },
            { key: "order_number", label: "Order ID", nowrap: true, render: (v, row) => <div><b className="font-mono text-blue-700">{v}</b><div className="text-[10px] text-slate-400">CRM #{row.crm_order_id}</div></div> },
            { key: "balance", label: "Balance", align: "right", render: v => <b className="text-orange-700">{fmt(v)}</b> },
          ]}
        />
        <PageControls page={page} setPage={value=>setPage(typeof value==="function"?value(page):value)} count={Number(data?.count||0)} pageSize={PAGE_SIZE} loading={loading}/>
      </Panel>
    </>}
  </>;
}
