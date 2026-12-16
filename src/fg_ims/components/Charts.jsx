import React from "react";
import { fmt, dateLabel } from "./fgimsUtils";
import { EmptyState } from "./FGIMSUI";

export function TrendChart({ rows = [], valueKey = "dispatch_quantity", labelKey = "date" }) {
  const data = rows.slice(-30);
  if (!data.length) {
    return <EmptyState title="No trend data" detail="No dispatch activity recorded in the selected period." />;
  }
  const values = data.map((r) => Number(r[valueKey] || 0));
  const max = Math.max(1, ...values);
  const w = 780, h = 225, left = 48, right = 14, top = 16, bottom = 30;
  const innerW = w - left - right, innerH = h - top - bottom;
  const points = data.map((r, i) => ({
    x: left + (data.length === 1 ? innerW / 2 : (i * innerW) / (data.length - 1)),
    y: top + innerH - (Number(r[valueKey] || 0) / max) * innerH,
    value: Number(r[valueKey] || 0),
    label: r[labelKey],
  }));
  const line = points.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
  const area = `${line} L ${points[points.length - 1].x} ${top + innerH} L ${points[0].x} ${top + innerH} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto min-w-[500px] w-full" role="img" aria-label="Daily dispatch quantity trend">
        <defs>
          <linearGradient id="fgimsTrendFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line
              x1={left}
              x2={w - right}
              y1={top + (i * innerH) / 4}
              y2={top + (i * innerH) / 4}
              stroke="#e2e8f0"
              strokeDasharray="3 4"
            />
            <text x="2" y={top + (i * innerH) / 4 + 3.5} fontSize="10" fill="#94a3b8" className="tabular-nums">
              {fmt(Math.round(max * (1 - i / 4)))}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#fgimsTrendFill)" />
        <path d={line} fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={data.length > 18 ? 2.5 : 3.5} fill="#ffffff" stroke="#2563eb" strokeWidth="2">
              <title>{`${dateLabel(p.label)} · ${fmt(p.value)} units`}</title>
            </circle>
            {(i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0) && (
              <text x={p.x} y={h - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                {p.label ? new Date(p.label).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : ""}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HorizontalBars({ rows = [], labelKey, valueKey, secondaryKey, secondaryLabel = "orders", limit = 8, tone = "blue" }) {
  const data = rows.slice(0, limit);
  const max = Math.max(1, ...data.map((r) => Number(r[valueKey] || 0)));
  if (!data.length) return <EmptyState title="No comparison data" detail="Nothing recorded in this period." />;
  const barColor = tone === "orange" ? "bg-orange-500" : tone === "emerald" ? "bg-emerald-600" : "bg-blue-600";

  return (
    <div className="divide-y divide-slate-100">
      {data.map((r, i) => {
        const val = Number(r[valueKey] || 0);
        const pct = Math.max(2, (val / max) * 100);
        return (
          <div key={`${r[labelKey] || i}-${i}`} className="py-2 first:pt-0 last:pb-0" title={`${r[labelKey] || "—"} · ${fmt(val)} units${secondaryKey && r[secondaryKey] != null ? ` · ${fmt(r[secondaryKey])} ${secondaryLabel}` : ""}`}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-bold text-slate-600 tabular-nums">
                  {i + 1}
                </span>
                <span className="truncate font-medium text-slate-700" title={r[labelKey] || "—"}>
                  {r[labelKey] || "—"}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                {secondaryKey && r[secondaryKey] != null && (
                  <span className="text-[10px] text-slate-400">
                    {fmt(r[secondaryKey])} {secondaryLabel}
                  </span>
                )}
                <b className="font-bold text-slate-900">{fmt(val)}</b>
              </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-slate-100" title={`${r[labelKey] || "—"} · ${fmt(val)} units${secondaryKey && r[secondaryKey] != null ? ` · ${fmt(r[secondaryKey])} ${secondaryLabel}` : ""}`}>
              <div className={`h-full rounded-[2px] ${barColor}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}


// One combined comparison chart for CRM Orders: ordered, dispatched and pending units.
export function OrdersCombinedChart({ rows = [], labelKey = "date" }) {
  const data = rows.slice(-30);
  const series = [
    { key: "order_quantity", label: "Ordered", color: "#2563eb" },
    { key: "dispatched_quantity", label: "Dispatched", color: "#059669" },
    { key: "balance_quantity", label: "Not In Stock", color: "#ea580c" },
  ];
  if (!data.length) return <EmptyState title="No order trend data" detail="No CRM order activity recorded in the selected period." />;
  const max = Math.max(1, ...data.flatMap((row) => series.map((item) => Number(row[item.key] || 0))));
  const w = 900, h = 270, left = 58, right = 18, top = 20, bottom = 42;
  const innerW = w - left - right, innerH = h - top - bottom;
  const xAt = (i) => left + (data.length === 1 ? innerW / 2 : (i * innerW) / (data.length - 1));
  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2">
        {series.map((item) => <span key={item.key} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />{item.label}</span>)}
      </div>
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto min-w-[560px] w-full" role="img" aria-label="Combined CRM order, dispatch and not in stock trend">
          {[0,1,2,3,4].map((i) => <g key={i}>
            <line x1={left} x2={w-right} y1={top + i*innerH/4} y2={top + i*innerH/4} stroke="#e2e8f0" strokeDasharray="3 4" />
            <text x="4" y={top + i*innerH/4 + 4} fontSize="11" fill="#94a3b8">{fmt(Math.round(max*(1-i/4)))}</text>
          </g>)}
          {series.map((item) => {
            const pts = data.map((row, i) => ({ x: xAt(i), y: top + innerH - (Number(row[item.key] || 0)/max)*innerH, value: Number(row[item.key] || 0), label: row[labelKey] }));
            const d = pts.map((pt, i) => `${i ? "L" : "M"} ${pt.x} ${pt.y}`).join(" ");
            return <g key={item.key}>
              <path d={d} fill="none" stroke={item.color} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((pt, i) => <circle key={i} cx={pt.x} cy={pt.y} r={data.length > 18 ? 2.5 : 3.8} fill="white" stroke={item.color} strokeWidth="2"><title>{`${item.label} · ${dateLabel(pt.label)} · ${fmt(pt.value)} units`}</title></circle>)}
            </g>;
          })}
          {data.map((row, i) => (i === 0 || i === data.length-1 || i % Math.ceil(data.length/7) === 0) ? <text key={i} x={xAt(i)} y={h-12} textAnchor="middle" fontSize="10" fill="#64748b">{row[labelKey] ? new Date(row[labelKey]).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : ""}</text> : null)}
        </svg>
      </div>
    </div>
  );
}
