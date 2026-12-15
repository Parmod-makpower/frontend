import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search, PackageX, Boxes, ClipboardList, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import { fmt, exportRowsToCsv, todayISO, daysAgoISO } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, btnPrimary, btnSecondary, inputClass, PageControls } from "../components/FGIMSUI";
import { TrendChart, HorizontalBars } from "../components/Charts";
import { useAuth } from "../../context/AuthContext";
import { roleOf } from "../components/fgimsUtils";

const PAGE_SIZE = 50;
const PRESETS = [
  { value: "all", label: "All Outstanding" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "last_90_days", label: "Last 3 Months" },
  { value: "custom", label: "Custom Range" },
];
export default function NotInStockPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const [period, setPeriod] = useState("all"), [from, setFrom] = useState(daysAgoISO(29)), [to, setTo] = useState(todayISO());
  const [searchInput, setSearchInput] = useState(""), [search, setSearch] = useState("");
  const [page, setPage] = useState(1), [data, setData] = useState(null), [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const params = useMemo(() => ({ period, page, page_size: PAGE_SIZE, search, ...(period === "custom" ? { from_date: from, to_date: to } : {}) }), [period, page, search, from, to]);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await getFGIMS("notInStock", params); setData(result); setOrders(rowsOf(result)); }
    catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [params]);
  useEffect(() => { load(); }, [load]);
  const summary = data?.summary || {};
  const exportCsv = () => exportRowsToCsv(
    ["Order", "Party", "Party ID", "CRM", "Product", "Original Qty", "Dispatched Qty", "Not In Stock Qty", "Verified At"],
    orders.flatMap(o => o.items.map(i => [o.crm_order_code, o.party_name, o.party_id, o.crm_user_name, i.product_name, i.original_quantity, i.dispatched_quantity, i.remaining_quantity, o.verified_at])),
    `fg-ims-not-in-stock-${period}-page-${page}.csv`
  );
  const dateLabel = period === "custom" ? `${from} to ${to}` : (PRESETS.find(x => x.value === period)?.label || "All Outstanding");

  return <>
    <PageTitle eyebrow="PENDING DISPATCH INTELLIGENCE" title="Not In Stock"
      subtitle="CRM-ordered quantities that have not yet been dispatched. This is an order-pending report, not a warehouse stock balance."
      actions={<><button type="button" className={btnSecondary} onClick={load} disabled={loading}><RefreshCw size={13}/> Refresh</button><button type="button" className={btnSecondary} onClick={exportCsv} disabled={!orders.length}><Download size={13}/> Export CSV</button></>} />

    <Panel title="Report Filters" subtitle="Filter by CRM order verification date.">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[190px] text-[11px] font-semibold text-slate-600">Date Range<select value={period} onChange={e => { setPeriod(e.target.value); setPage(1); }} className={`${inputClass} mt-1`}>
          {PRESETS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select></label>
        {period === "custom" && <><label className="text-[11px] font-semibold text-slate-600">From<input type="date" value={from} onChange={e => setFrom(e.target.value)} className={`${inputClass} mt-1`}/></label><label className="text-[11px] font-semibold text-slate-600">To<input type="date" value={to} onChange={e => setTo(e.target.value)} className={`${inputClass} mt-1`}/></label></>}
        <form onSubmit={e => { e.preventDefault(); setPage(1); setSearch(searchInput.trim()); }} className="flex min-w-[220px] flex-1 gap-2 sm:max-w-md">
          <div className="relative flex-1"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search order, party, CRM, product" className={`${inputClass} pl-7`}/></div>
          <button className={btnPrimary}><Search size={13}/> Search</button>
        </form>
      </div>
      <div className="mt-2 text-[10px] text-slate-400">Showing: {dateLabel}</div>
    </Panel>

    {error && <ErrorState error={error} onRetry={load}/>}
    {loading ? <Spinner label="Loading Not In Stock dashboard..."/> : <>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Pending Quantity" value={fmt(summary.pending_quantity)} note="Total units not yet dispatched" icon={PackageX} tone="orange"/>
        <Metric label="Pending Items" value={fmt(summary.pending_lines)} note="Order item lines with balance" icon={Boxes} tone="blue"/>
        <Metric label="Pending Orders" value={fmt(summary.pending_orders)} note="Orders with at least one pending item" icon={ClipboardList} tone="violet"/>
        <Metric label="Affected Parties" value={fmt(summary.pending_parties)} note="Parties with pending quantities" icon={Users} tone="amber"/>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Outstanding Quantity by Order Date" subtitle="Current pending units grouped by CRM verification date"><TrendChart rows={data?.trend || []} valueKey="pending_quantity"/></Panel>
        <Panel title="Top Pending Products" subtitle="Products with the highest outstanding quantity"><HorizontalBars rows={data?.products || []} labelKey="product__product_name" valueKey="pending_quantity" tone="orange" limit={10}/></Panel>
        {admin && <Panel title="Pending Work by CRM" subtitle="Outstanding quantities across all CRM users"><HorizontalBars rows={data?.crms || []} labelKey="inbox_order__crm_order__crm_user__name" valueKey="pending_quantity" tone="blue" limit={10}/></Panel>}
      </div>
      <Panel title={`Outstanding Order Items · ${fmt(data?.count || 0)} rows`} subtitle="An item remains visible until cumulative dispatch reaches or exceeds its current CRM quantity." className="mt-4">
        <div className="space-y-3">
          {orders.map(order => <div key={order.id} className="overflow-hidden rounded border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2.5">
              <div><div className="text-xs font-bold text-slate-900">{order.crm_order_code || `Order #${order.crm_order_id}`} · {order.party_name}</div><div className="mt-0.5 text-[10px] text-slate-500">CRM: {order.crm_user_name} · Party ID: {order.party_id || "—"} · Verified: {order.verified_at ? new Date(order.verified_at).toLocaleDateString("en-IN") : "—"}</div></div>
              <span className="rounded bg-orange-50 px-2 py-1 text-[10px] font-bold text-orange-700">{order.items.length} pending item(s)</span>
            </div>
            <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-xs"><thead className="bg-white text-slate-500"><tr><th className="p-2.5 text-left">Product</th><th className="p-2.5 text-right">Original Qty</th><th className="p-2.5 text-right">Dispatched</th><th className="p-2.5 text-right">Not In Stock</th><th className="p-2.5 text-left">Progress</th></tr></thead><tbody>
              {order.items.map(item => { const pct = item.original_quantity > 0 ? Math.min(100, Math.round(item.dispatched_quantity / item.original_quantity * 100)) : 0; return <tr key={item.id} className="border-t"><td className="p-2.5 font-semibold text-slate-800">{item.product_name}</td><td className="p-2.5 text-right tabular-nums">{fmt(item.original_quantity)}</td><td className="p-2.5 text-right tabular-nums">{fmt(item.dispatched_quantity)}</td><td className="p-2.5 text-right font-bold text-orange-700 tabular-nums">{fmt(item.remaining_quantity)}</td><td className="p-2.5"><div className="h-1.5 w-28 overflow-hidden rounded bg-slate-100"><div className="h-full rounded bg-blue-600" style={{ width: `${pct}%` }}/></div><div className="mt-1 text-[9px] text-slate-400">{pct}% dispatched</div></td></tr>; })}
            </tbody></table></div>
            {order.remarks && <div className="border-t bg-slate-50/60 px-3 py-2 text-[10px] text-slate-500"><b>CRM Remarks:</b> {order.remarks}</div>}
          </div>)}
          {!orders.length && <div className="py-10 text-center text-xs text-slate-500">No outstanding order quantities found for this filter.</div>}
        </div>
        <PageControls page={page} setPage={setPage} count={Number(data?.count || 0)} pageSize={PAGE_SIZE} loading={loading}/>
      </Panel>
    </>}
  </>;
}
