import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Truck } from "lucide-react";
import { getFGIMS, refreshFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import { fmt, dateLabel } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, btnSecondary, PageControls } from "../components/FGIMSUI";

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
      <PageTitle eyebrow="LAST 7 DAYS" title="Dispatch Timeline"
        subtitle="Approved orders awaiting their first dispatch. Only the last 7 days are included; 50 orders load per page."
        actions={<button className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13} className={loading ? "animate-spin" : ""}/> Refresh</button>} />
      {error && <ErrorState error={error} onRetry={() => load(true)} />}
      {loading ? <Spinner label="Loading last 7 days orders..." /> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric label="Orders Not Dispatched" value={fmt(count)} note="Last 7 days · all pages" icon={Truck} tone="blue" />
          <Metric label="Order Items" value={fmt(totalItems)} note="Current page" icon={Truck} tone="violet" />
          <Metric label="Ordered Quantity" value={fmt(totalQty)} note="Current page" icon={Truck} tone="orange" />
        </div>
        <Panel title="Orders Awaiting First Dispatch" subtitle="Newest verified orders first.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-xs">
              <thead><tr className="border-b bg-slate-50 text-left text-slate-500">
                <th className="p-3">#</th><th className="p-3">Order ID</th><th className="p-3">Party</th>
                <th className="p-3">CRM</th><th className="p-3">SS</th><th className="p-3">Verified Date</th>
                <th className="p-3 text-right">Items</th><th className="p-3 text-right">Order Qty</th><th className="p-3">Source Order</th>
              </tr></thead>
              <tbody>
                {rows.map((row, index) => <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-3 text-slate-400">{(page - 1) * PAGE_SIZE + index + 1}</td>
                  <td className="p-3 font-mono font-bold text-blue-700">{row.order_number}</td>
                  <td className="p-3 font-semibold text-slate-800">{row.party_name || "—"}</td>
                  <td className="p-3">{row.crm_name || "—"}</td><td className="p-3">{row.ss_name || "—"}</td>
                  <td className="p-3 whitespace-nowrap">{dateLabel(row.punched_at)}</td>
                  <td className="p-3 text-right tabular-nums">{fmt(row.item_count)}</td>
                  <td className="p-3 text-right font-semibold tabular-nums">{fmt(row.order_quantity)}</td>
                  <td className="p-3">{row.source_order_id || "—"}</td>
                </tr>)}
                {!rows.length && <tr><td colSpan={9} className="p-8 text-center text-slate-400">No orders are waiting for their first dispatch in the last 7 days.</td></tr>}
              </tbody>
            </table>
          </div>
          <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
        </Panel>
      </>}
    </div>
  );
}
