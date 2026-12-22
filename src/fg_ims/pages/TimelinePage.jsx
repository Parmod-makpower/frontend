import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Clock3, CalendarDays, Package, Truck } from "lucide-react";
import { getFGIMS, refreshFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import { fmt, dateLabel } from "../components/fgimsUtils";
import {
  PageTitle, Panel, Spinner, ErrorState, Metric, btnSecondary, PageControls,
} from "../components/FGIMSUI";

const PAGE_SIZE = 50;

export default function TimelinePage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (force = false) => {
    try {
      setError("");
      setLoading(true);
      const result = await (force ? refreshFGIMS : getFGIMS)("timeline", {
        page, page_size: PAGE_SIZE,
      });
      setRows(rowsOf(result));
      setCount(Number(result?.count || 0));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const totalItems = rows.reduce((sum, row) => sum + Number(row.item_count || 0), 0);
  const totalQty = rows.reduce((sum, row) => sum + Number(row.order_quantity || 0), 0);

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="PENDING DISPATCH QUEUE"
        title="Dispatch Timeline"
        subtitle="Only approved orders with no dispatch entry yet are shown. Orders disappear after their first dispatch."
        actions={<button className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13} className={loading ? "animate-spin" : ""}/> Refresh</button>}
      />
      {error && <ErrorState error={error} onRetry={() => load(true)}/>}
      {loading ? <Spinner label="Loading pending orders..."/> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric label="Orders Not Dispatched" value={fmt(count)} note="No dispatch entry exists" icon={Truck} tone="blue"/>
          <Metric label="Order Items" value={fmt(totalItems)} note="Visible page" icon={Package} tone="violet"/>
          <Metric label="Ordered Quantity" value={fmt(totalQty)} note="Visible page" icon={CalendarDays} tone="orange"/>
        </div>
        <Panel title="Orders Awaiting First Dispatch" subtitle="Sorted by latest CRM verification.">
          {rows.length ? <div className="divide-y divide-slate-100">
            {rows.map((row) => (
              <article key={row.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="font-mono text-sm text-blue-700">{row.order_number}</b>
                    <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">NOT DISPATCHED</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-800">{row.party_name || "—"}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500">CRM: {row.crm_name || "—"} · SS: {row.ss_name || "—"}</div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-500"><Clock3 size={12}/>{dateLabel(row.punched_at)}</div>
                <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-2 sm:w-auto sm:min-w-[300px] sm:border-0 sm:pt-0">
                  <div><div className="text-[9px] uppercase text-slate-400">Items</div><b className="text-xs text-slate-700">{fmt(row.item_count)}</b></div>
                  <div><div className="text-[9px] uppercase text-slate-400">Order Qty</div><b className="text-xs text-slate-700">{fmt(row.order_quantity)}</b></div>
                  <div><div className="text-[9px] uppercase text-slate-400">Source Order</div><b className="text-xs text-slate-700">{row.source_order_id || "—"}</b></div>
                </div>
                {row.remarks && <p className="w-full truncate border-t border-slate-100 pt-2 text-[10px] text-slate-500" title={row.remarks}>Remarks: {row.remarks}</p>}
              </article>
            ))}
          </div> : <div className="py-10 text-center text-xs text-slate-500">No orders are waiting for their first dispatch.</div>}
          <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading}/>
        </Panel>
      </>}
    </div>
  );
}
