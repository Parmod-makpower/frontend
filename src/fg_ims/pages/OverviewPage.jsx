import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Truck, ArrowDownToLine, ArrowUpFromLine, Database } from "lucide-react";
import { getFGIMS, refreshFGIMS, errorMessage } from "../api/fgImsApi";
import { fmt, dateLabel } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, btnSecondary, EmptyState } from "../components/FGIMSUI";
import { TrendChart, HorizontalBars } from "../components/Charts";

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (force = false) => {
    try {
      setError(""); setLoading(true);
      setData(await (force ? refreshFGIMS : getFGIMS)("dashboard"));
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  return <div className="space-y-4">
    <PageTitle title="FG IMS Overview" subtitle="Dispatch, stock movement and performance overview" actions={<button className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13} className={loading ? "animate-spin" : ""}/> Refresh</button>} />
    {loading ? <Spinner label="Loading overview..."/> : error ? <ErrorState error={error} onRetry={() => load(true)}/> : <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Dispatch Quantity" value={fmt(data?.dispatch_quantity)} note="Total dispatched units" icon={Truck} tone="blue"/>
        <Metric label="Stock IN" value={fmt(data?.in_quantity)} note="Total inward units" icon={ArrowDownToLine} tone="green"/>
        <Metric label="Stock OUT" value={fmt(data?.out_quantity)} note="Total outward units" icon={ArrowUpFromLine} tone="orange"/>
        <Metric label="Total Transactions" value={fmt(data?.total_entries)} note="Dispatch + IN + OUT" icon={Database} tone="violet"/>
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <Panel title="Daily Dispatch Trend" subtitle="Daily dispatched quantity for the last 30 days"><TrendChart rows={data?.trend || []}/></Panel>
        <Panel title="Top Moving Products" subtitle="Products ranked by dispatched quantity"><HorizontalBars rows={data?.top_products || []} labelKey="product_name" valueKey="quantity" secondaryKey="entries" secondaryLabel="entries" limit={8}/></Panel>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        <Panel title="Party Performance" subtitle="Top parties by dispatched quantity"><HorizontalBars rows={data?.party_performance || []} labelKey="party_name" valueKey="quantity" secondaryKey="entries" secondaryLabel="entries" tone="emerald" limit={8}/></Panel>
        <Panel title="CRM Performance" subtitle="Top CRM users by dispatched quantity"><HorizontalBars rows={data?.crm_performance || []} labelKey="crm_name" valueKey="quantity" secondaryKey="entries" secondaryLabel="entries" tone="orange" limit={8}/></Panel>
      </div>
      <Panel title="Latest Transaction Activity" subtitle="Most recent Dispatch, IN and OUT entries">
        {(data?.latest_activity || []).length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-xs"><thead><tr className="border-b border-slate-200 text-left text-slate-500"><th className="p-2">Date</th><th className="p-2">Type</th><th className="p-2">Product</th><th className="p-2 text-right">Quantity</th><th className="p-2">Party</th><th className="p-2">External ID</th></tr></thead><tbody>{data.latest_activity.map(row => <tr key={row.id} className="border-b border-slate-100"><td className="p-2 whitespace-nowrap">{dateLabel(row.transaction_date)}</td><td className="p-2"><span className={`rounded px-2 py-1 text-[10px] font-bold ${row.kind === "IN" ? "bg-emerald-50 text-emerald-700" : row.kind === "OUT" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"}`}>{row.kind}</span></td><td className="p-2 font-semibold text-slate-800">{row.product_name}</td><td className="p-2 text-right font-bold tabular-nums">{fmt(row.quantity)}</td><td className="p-2">{row.party_name || "—"}</td><td className="max-w-[230px] truncate p-2 font-mono text-[10px]" title={row.external_id}>{row.external_id}</td></tr>)}</tbody></table></div> : <EmptyState title="No recent activity" detail="Transactions will appear here after the first entry."/>}
      </Panel>
    </>}
  </div>;
}
