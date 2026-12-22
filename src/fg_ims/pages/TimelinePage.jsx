import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Clock3, Package, Truck } from "lucide-react";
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
        page,
        page_size: PAGE_SIZE,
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
        subtitle="Only approved orders from the last 7 days with no dispatch entry yet. Maximum 50 orders load per page."
        actions={
          <button className={btnSecondary} onClick={() => load(true)} disabled={loading}>
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        }
      />

      {error && <ErrorState error={error} onRetry={() => load(true)} />}

      {loading ? <Spinner label="Loading last 7 days pending orders..." /> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Orders Not Dispatched" value={fmt(count)} note="Last 7 days · no dispatch entry" icon={Truck} tone="blue" />
            <Metric label="Order Items" value={fmt(totalItems)} note="Current page" icon={Package} tone="violet" />
            <Metric label="Ordered Quantity" value={fmt(totalQty)} note="Current page" icon={Clock3} tone="orange" />
          </div>

          <Panel title="Orders Awaiting First Dispatch" subtitle="Only orders with zero dispatch entries are listed. Sorted by latest CRM verification.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-[10px] uppercase tracking-wide text-slate-500">
                    <th className="whitespace-nowrap p-2">Verified Date</th>
                    <th className="whitespace-nowrap p-2">Order Number</th>
                    <th className="p-2">Party</th>
                    <th className="p-2">CRM</th>
                    <th className="p-2">SS</th>
                    <th className="p-2 text-right">Items</th>
                    <th className="p-2 text-right">Order Qty</th>
                    <th className="p-2">Source Order</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/70">
                      <td className="whitespace-nowrap p-2 text-slate-600">{dateLabel(row.punched_at)}</td>
                      <td className="whitespace-nowrap p-2 font-mono font-bold text-blue-700">{row.order_number || "—"}</td>
                      <td className="max-w-[220px] truncate p-2 font-semibold text-slate-800" title={row.party_name || ""}>{row.party_name || "—"}</td>
                      <td className="p-2">{row.crm_name || "—"}</td>
                      <td className="p-2">{row.ss_name || "—"}</td>
                      <td className="p-2 text-right tabular-nums">{fmt(row.item_count)}</td>
                      <td className="p-2 text-right font-semibold tabular-nums">{fmt(row.order_quantity)}</td>
                      <td className="p-2 font-mono">{row.source_order_id || "—"}</td>
                      <td className="p-2"><span className="inline-flex whitespace-nowrap rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">NOT DISPATCHED</span></td>
                    </tr>
                  ))}
                  {!rows.length && (
                    <tr><td className="p-8 text-center text-slate-500" colSpan={9}>No undispatched orders found in the last 7 days.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
          </Panel>
        </>
      )}
    </div>
  );
}
