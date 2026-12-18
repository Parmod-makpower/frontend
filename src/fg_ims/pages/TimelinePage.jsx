import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, CalendarDays, Clock3, Package, RefreshCw, Search, Truck } from "lucide-react";
import { refreshFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { todayISO, fmt } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, Metric, btnSecondary, inputClass } from "../components/FGIMSUI";

const PERIODS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "custom", label: "Custom" },
];

export default function TimelinePage() {
  const [period, setPeriod] = useState("today");
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());
  const [search, setSearch] = useState("");

  const params = useMemo(() => ({
    period,
    ...(period === "custom" ? { from_date: from, to_date: to } : {}),
  }), [period, from, to]);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["fgims", "dispatch-timeline", params],
    queryFn: () => refreshFGIMS("timeline", params),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });

  const allRows = rowsOf(data);
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return allRows;
    return allRows.filter((row) => [row.order_number, row.source_order_id, row.party_name, row.crm_name]
      .filter(Boolean).join(" ").toLowerCase().includes(term));
  }, [allRows, search]);

  const totalItems = rows.reduce((sum, row) => sum + Number(row.item_count || 0), 0);
  const totalQty = rows.reduce((sum, row) => sum + Number(row.order_quantity || 0), 0);

  const displayDate = (value) => value ? new Date(value).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  }) : "—";

  return <>
    <PageTitle
      eyebrow="CRM PUNCH → DISPATCH TRACKING"
      title="Dispatch Timeline"
      subtitle="Only orders with zero dispatch entries appear here. As soon as even one item is dispatched, the complete order disappears from this timeline."
      actions={<button type="button" className={btnSecondary} onClick={() => refetch()} disabled={isFetching}><RefreshCw size={13} className={isFetching ? "animate-spin" : ""}/> Refresh</button>}
    />

    <Panel title="Timeline Filters" subtitle="Date is based on the CRM order entering the dispatch queue. Search filters the loaded timeline locally.">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[170px] text-[11px] font-semibold text-slate-600">Date Range
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className={`${inputClass} mt-1`}>
            {PERIODS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        {period === "custom" && <>
          <label className="text-[11px] font-semibold text-slate-600">From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} mt-1`}/></label>
          <label className="text-[11px] font-semibold text-slate-600">To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} mt-1`}/></label>
        </>}
        <label className="min-w-[220px] flex-1 text-[11px] font-semibold text-slate-600">Search Order Number / Party / CRM
          <span className="relative mt-1 block"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search loaded timeline..." className={`${inputClass} pl-7`}/></span>
        </label>
      </div>
    </Panel>

    {error && <div className="mt-3"><ErrorState error={errorMessage(error)} onRetry={() => refetch()}/></div>}
    {isLoading ? <div className="mt-4 rounded border border-slate-200 bg-white p-8"><Spinner label="Loading dispatch timeline..."/></div> : <>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Orders Not Started" value={fmt(rows.length)} note="No dispatch entry created" icon={Activity} tone="blue"/>
        <Metric label="Order Items" value={fmt(totalItems)} note="Pending order lines" icon={Package} tone="violet"/>
        <Metric label="Ordered Quantity" value={fmt(totalQty)} note="Units across visible orders" icon={Truck} tone="orange"/>
      </div>

      <Panel className="mt-4" title={`CRM Punch Timeline · ${fmt(rows.length)} orders`} subtitle="Orders are sorted newest first. Partial or fully dispatched orders are intentionally excluded.">
        {rows.length ? <div className="relative space-y-3">
          <div className="absolute bottom-5 left-[17px] top-5 w-px bg-slate-200"/>
          {rows.map((row) => <article key={row.inbox_id} className="relative flex gap-3">
            <div className="z-[1] mt-3 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-blue-200 bg-blue-50 text-blue-700"><Clock3 size={15}/></div>
            <div className="min-w-0 flex-1 rounded border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><b className="font-mono text-sm text-blue-700">{row.order_number}</b><span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700">NOT STARTED</span></div>
                  <div className="mt-1 truncate text-xs font-bold text-slate-800">{row.party_name || "—"}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500">CRM: {row.crm_name || "—"} <span className="px-1 text-slate-300">•</span> SS: {row.ss_name || "—"}</div>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500"><CalendarDays size={12}/>{displayDate(row.punched_at)}</div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 sm:grid-cols-4">
                <div><div className="text-[9px] font-semibold uppercase text-slate-400">Source Order</div><div className="mt-0.5 text-xs font-semibold text-slate-700">{row.source_order_id || "—"}</div></div>
                <div><div className="text-[9px] font-semibold uppercase text-slate-400">Items</div><div className="mt-0.5 text-xs font-semibold text-slate-700">{fmt(row.item_count)}</div></div>
                <div><div className="text-[9px] font-semibold uppercase text-slate-400">Order Qty</div><div className="mt-0.5 text-xs font-bold text-slate-800">{fmt(row.order_quantity)}</div></div>
                <div><div className="text-[9px] font-semibold uppercase text-slate-400">CRM Verified</div><div className="mt-0.5 text-xs font-semibold text-slate-700">{displayDate(row.verified_at)}</div></div>
              </div>
              {row.remarks && <p className="mt-2 truncate border-t border-slate-100 pt-2 text-[10px] text-slate-500" title={row.remarks}>Remarks: {row.remarks}</p>}
            </div>
          </article>)}
        </div> : <div className="py-12 text-center"><div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Truck size={20}/></div><div className="mt-3 text-sm font-bold text-slate-800">No untouched orders found</div><p className="mt-1 text-xs text-slate-500">Every order in this date range either has a dispatch entry or no pending CRM order.</p></div>}
      </Panel>
    </>}
  </>;
}
