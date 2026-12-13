import React from "react";
import { LoaderCircle, RefreshCw, AlertCircle, PackageOpen, ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight } from "lucide-react";

// Compact, crisp enterprise tokens — minimal border radius (rounded = 4px), tight vertical density, sharp borders
export const inputClass =
  "h-8 w-full rounded border border-slate-300 bg-white px-2.5 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 disabled:bg-slate-100 disabled:text-slate-400";

export const selectClass =
  "h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 disabled:bg-slate-100";

export const btnPrimary =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded bg-blue-600 px-3 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700 active:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

export const btnAccent =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded bg-orange-600 px-3 text-xs font-semibold text-white shadow-2xs transition hover:bg-orange-700 active:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

export const btnSecondary =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

export function Spinner({ label = "Loading data..." }) {
  return (
    <div className="flex min-h-36 items-center justify-center gap-2 text-xs font-medium text-slate-500">
      <LoaderCircle className="h-4 w-4 animate-spin text-blue-600" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-800">
      <div className="flex items-center gap-2">
        <AlertCircle size={15} className="shrink-0 text-rose-600" />
        <span className="font-medium">{error}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-7 items-center gap-1.5 rounded border border-rose-300 bg-white px-2.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
        >
          <RefreshCw size={12} /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = "No records found", detail = "Adjust your filters or date range to see records." }) {
  return (
    <div className="flex min-h-36 flex-col items-center justify-center gap-1.5 px-4 py-8 text-center">
      <div className="grid h-8 w-8 place-items-center rounded border border-slate-200 bg-slate-50 text-slate-400">
        <PackageOpen size={16} />
      </div>
      <b className="text-xs font-semibold text-slate-700">{title}</b>
      <span className="max-w-sm text-[11px] text-slate-400">{detail}</span>
    </div>
  );
}

export function PageTitle({ eyebrow = "FG INVENTORY MANAGEMENT", title, subtitle, actions }) {
  return (
    <div className="mb-4 flex flex-col gap-2.5 border-b border-slate-200/90 pb-3.5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{eyebrow}</div>
        <h1 className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, subtitle, action, children, className = "", bodyClassName = "p-3.5 sm:p-4", flush = false }) {
  return (
    <section className={`min-w-0 rounded border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 sm:px-4">
          <div className="min-w-0">
            <h2 className="text-[13px] font-bold tracking-tight text-slate-800">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={flush ? "" : bodyClassName}>{children}</div>
    </section>
  );
}

export function Metric({ label, value, note, badge, trend, icon: Icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
    violet: "bg-violet-50 text-violet-600 border-violet-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
  };
  return (
    <div className="min-w-0 rounded border border-slate-200 bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-semibold text-slate-500">{label}</span>
        {Icon && (
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded border ${tones[tone] || tones.blue}`}>
            <Icon size={14} />
          </span>
        )}
      </div>
      <div className="mt-2 truncate text-xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-[22px]">
        {value}
      </div>
      {(note || badge) && (
        <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
          {badge && (
            <span
              className={`inline-flex items-center gap-0.5 font-bold ${
                trend === "down" ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {trend === "down" ? <ArrowDownRight size={11} /> : <ArrowUpRight size={11} />}
              {badge}
            </span>
          )}
          {note && <span className="truncate text-slate-400">{note}</span>}
        </div>
      )}
    </div>
  );
}

export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-600">{label}</span>
        {hint && <span className="text-[10px] text-slate-400">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function StatusBadge({ status, tone }) {
  const normalized = String(status || "").toLowerCase();
  const resolved =
    tone ||
    (normalized.includes("in") || normalized.includes("active") || normalized.includes("ok") || normalized.includes("dispatched")
      ? "success"
      : normalized.includes("neg") || normalized.includes("out") || normalized.includes("zero") || normalized.includes("error")
      ? "danger"
      : normalized.includes("pending") || normalized.includes("partial") || normalized.includes("low")
      ? "warning"
      : "neutral");
  const styles = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    danger: "bg-rose-50 text-rose-700 border-rose-200/80",
    warning: "bg-amber-50 text-amber-700 border-amber-200/80",
    info: "bg-blue-50 text-blue-700 border-blue-200/80",
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${styles[resolved]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function DataTable({ columns, rows, empty = "No data available", compact = false }) {
  if (!rows?.length) return <EmptyState title={empty} />;
  const pad = compact ? "px-2.5 py-2" : "px-3 py-2.5";
  return (
    <div className="w-full overflow-x-auto rounded border border-slate-200">
      <table className="w-full min-w-[640px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/95">
            {columns.map((c) => (
              <th
                key={c.key}
                className={`whitespace-nowrap ${pad} text-[10px] font-extrabold uppercase tracking-wider text-slate-500 border-r border-slate-200/60 last:border-r-0 ${
                  c.align === "right" ? "text-right" : ""
                }`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 bg-white">
          {rows.map((row, i) => (
            <tr
              key={row.id ?? row.dispatch_no ?? row.crm_order_item_id ?? `${i}`}
              className="transition-colors hover:bg-blue-50/30"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`max-w-[280px] ${pad} text-slate-700 border-r border-slate-100 last:border-r-0 ${
                    c.align === "right" ? "text-right tabular-nums" : ""
                  } ${c.nowrap ? "whitespace-nowrap" : ""}`}
                >
                  {c.render ? c.render(row[c.key], row, i) : (row[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DateRange({ from, to, setFrom, setTo }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <input
        aria-label="From date"
        type="date"
        value={from}
        onChange={(e) => setFrom(e.target.value)}
        className={`${inputClass} w-auto`}
      />
      <span className="text-[11px] font-medium text-slate-400">to</span>
      <input
        aria-label="To date"
        type="date"
        value={to}
        onChange={(e) => setTo(e.target.value)}
        className={`${inputClass} w-auto`}
      />
    </div>
  );
}

export function PageControls({ page, setPage, count = 0, pageSize = 50, loading = false }) {
  const pages = Math.max(1, Math.ceil(Number(count || 0) / pageSize));
  const start = count ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(page * pageSize, count);
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-500">
      <span className="tabular-nums">
        {count ? (
          <>
            Showing <b className="font-semibold text-slate-700">{start.toLocaleString("en-IN")}–{end.toLocaleString("en-IN")}</b> of{" "}
            <b className="font-semibold text-slate-700">{count.toLocaleString("en-IN")}</b> records
          </>
        ) : (
          "0 records"
        )}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => setPage((v) => Math.max(1, v - 1))}
          className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft size={13} /> Prev
        </button>
        <span className="px-2 font-semibold text-slate-700 tabular-nums">
          Page {page} of {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages || loading}
          onClick={() => setPage((v) => Math.min(pages, v + 1))}
          className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          Next <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
