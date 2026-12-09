import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  FileCheck2,
  Files,
  FolderClock,
  Archive,
  RefreshCw,
  Camera,
  FolderSearch,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';

const DEPARTMENT_META = {
  SALES: { label: 'Sales', bar: '#2563eb', badge: 'bg-blue-50 text-blue-700 border-blue-200/70' },
  PURCHASE: { label: 'Purchase', bar: '#10b981', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/70' },
  REWORK: { label: 'Rework', bar: '#f59e0b', badge: 'bg-amber-50 text-amber-700 border-amber-200/70' },
  REJECTION: { label: 'Rejection', bar: '#f43f5e', badge: 'bg-rose-50 text-rose-700 border-rose-200/70' },
  RETURN: { label: 'Return', bar: '#6366f1', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/70' },
  OTHER: { label: 'Other', bar: '#64748b', badge: 'bg-slate-100 text-slate-700 border-slate-200/80' },
};

export default function OverviewPage() {
  const { data, isLoading, error, refetch } = useDocumentDashboard();
  const go = useNavigate();
  const [hoveredDept, setHoveredDept] = useState(null);

  const metrics = [
    {
      label: 'Total documents',
      value: data?.total_documents ?? 0,
      sub: 'All records in scope',
      Icon: Files,
      iconWrap: 'bg-blue-50/90 text-blue-600 ring-1 ring-blue-100',
      accent: 'from-blue-600/15 to-transparent',
    },
    {
      label: 'Uploaded today',
      value: data?.today_uploads ?? 0,
      sub: 'Added in current cycle',
      Icon: FileCheck2,
      iconWrap: 'bg-emerald-50/90 text-emerald-600 ring-1 ring-emerald-100',
      accent: 'from-emerald-500/15 to-transparent',
    },
    {
      label: 'Draft documents',
      value: data?.draft_documents ?? 0,
      sub: 'Pending or interrupted',
      Icon: FolderClock,
      iconWrap: 'bg-amber-50/90 text-amber-600 ring-1 ring-amber-100',
      accent: 'from-amber-500/15 to-transparent',
    },
    {
      label: 'Archived',
      value: data?.archived_documents ?? 0,
      sub: 'Moved out of active view',
      Icon: Archive,
      iconWrap: 'bg-violet-50/90 text-violet-600 ring-1 ring-violet-100',
      accent: 'from-violet-500/15 to-transparent',
    },
  ];

  const chartItems = Object.entries(DEPARTMENT_META).map(([key, meta]) => {
    const count = data?.by_type?.find((x) => x.document_type === key)?.count ?? 0;
    return { key, count, ...meta };
  });

  const totalByType = chartItems.reduce((acc, item) => acc + item.count, 0);
  const maxCount = Math.max(1, ...chartItems.map((item) => item.count));

  // SVG Vertical Bar Chart Geometry
  const svgWidth = 600;
  const svgHeight = 230;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const slotW = plotW / chartItems.length;
  const barW = Math.min(46, Math.max(24, slotW * 0.46));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="space-y-4 ">
     <MobilePageHeader title = "Overview"/>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-50/90 border border-rose-200 text-rose-700 rounded-lg p-3.5 flex items-center justify-between gap-3 text-xs font-medium">
          <span>Unable to load dashboard. {error.message}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="tap-feedback bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map(({ label, value, sub, Icon, iconWrap, accent }) => (
          <div
            key={label}
            className="group relative overflow-hidden bg-white border border-slate-200/85 hover:border-slate-300/90 rounded-lg p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all"
          >
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-14 bg-linear-to-b ${accent} opacity-70`}
            />
            <div className="relative flex items-start justify-between gap-2">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconWrap}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-full">
                Live
              </span>
            </div>

            <div className="relative mt-4">
              <div className="text-xs font-medium text-slate-500">{label}</div>
              <div className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-400 my-1.5" />
                ) : (
                  value
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Chart + Side Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bar Graph Card */}
        <section className="lg:col-span-8 bg-white border border-slate-200/85 rounded-lg p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                  Documents by department
                </h2>
                <p className="text-xs text-slate-500">
                  Click any bar or department pill to filter records
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => go('/documents/list')}
              className="tap-feedback inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/70 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
              <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
              <span>Loading bar chart…</span>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Responsive Vertical Bar Chart */}
              <div className="relative w-full bg-slate-50/65 border border-slate-200/60 rounded-lg p-2 sm:p-3">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-52 sm:h-56 overflow-visible select-none"
                  role="img"
                  aria-label="Documents by department bar graph"
                >
                  {/* Horizontal Gridlines & Y-Axis Labels */}
                  {yTicks.map((ratio) => {
                    const y = padTop + plotH * (1 - ratio);
                    const tickVal = Math.round(maxCount * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={svgWidth - padRight}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray={ratio === 0 ? undefined : '4 4'}
                          strokeWidth="1"
                        />
                        <text
                          x={padLeft - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          className="fill-slate-400 text-[10px] font-medium tabular-nums"
                        >
                          {tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {chartItems.map((item, idx) => {
                    const centerX = padLeft + slotW * idx + slotW / 2;
                    const x = centerX - barW / 2;
                    const barHeight =
                      item.count > 0 ? Math.max(8, (item.count / maxCount) * plotH) : 0;
                    const y = padTop + plotH - barHeight;
                    const isHovered = hoveredDept === item.key;

                    return (
                      <g
                        key={item.key}
                        onMouseEnter={() => setHoveredDept(item.key)}
                        onMouseLeave={() => setHoveredDept(null)}
                        onClick={() => go(`/documents/list?team=${item.key}`)}
                        className="cursor-pointer"
                      >
                        {/* Hover column highlight */}
                        <rect
                          x={padLeft + slotW * idx + 4}
                          y={padTop - 8}
                          width={Math.max(0, slotW - 8)}
                          height={plotH + 12}
                          rx="8"
                          fill={isHovered ? '#f1f5f9' : 'transparent'}
                        />

                        {/* Value label above bar */}
                        <text
                          x={centerX}
                          y={Math.max(12, y - 7)}
                          textAnchor="middle"
                          className={`text-[11px] font-bold tabular-nums transition-opacity ${
                            isHovered ? 'fill-slate-900' : 'fill-slate-700'
                          }`}
                        >
                          {item.count}
                        </text>

                        {/* Bar */}
                        {barHeight > 0 && (
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={barHeight}
                            rx="6"
                            fill={item.bar}
                            opacity={hoveredDept && !isHovered ? 0.55 : 1}
                            className="transition-all duration-300"
                          />
                        )}

                        {/* X-Axis Department Label */}
                        <text
                          x={centerX}
                          y={svgHeight - 11}
                          textAnchor="middle"
                          className={`text-[11px] font-semibold transition-colors ${
                            isHovered ? 'fill-blue-600' : 'fill-slate-600'
                          }`}
                        >
                          {item.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Department Breakdown Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {chartItems.map((item) => {
                  const pct = totalByType > 0 ? Math.round((item.count / totalByType) * 100) : 0;
                  const active = hoveredDept === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onMouseEnter={() => setHoveredDept(item.key)}
                      onMouseLeave={() => setHoveredDept(null)}
                      onClick={() => go(`/documents/list?team=${item.key}`)}
                      className={`tap-feedback flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-all ${
                        active
                          ? 'bg-slate-50 border-slate-300 shadow-2xs'
                          : 'bg-white border-slate-200/75 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.bar }}
                        />
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <span className="text-xs font-bold text-slate-900 tabular-nums">
                          {item.count}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                          ({pct}%)
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right Side Cards */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {data?.can_upload_documents && (
            <aside className="bg-linear-to-br from-blue-600 to-blue-700 text-white rounded-lg p-5 shadow-[0_10px_24px_-8px_rgba(37,99,235,0.45)] flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-[15px] font-semibold">Instant bill scanner</h2>
                  <p className="text-xs text-blue-100 leading-relaxed mt-1">
                    Capture multi-page bills with your rear camera. Auto-compressed to WebP up to 50 pages.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => go('/documents/upload')}
                className="tap-feedback mt-5 w-full bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs sm:text-[13px] py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>Open Camera &amp; Scan</span>
              </button>
            </aside>
          )}

          <div className="bg-white border border-slate-200/85 rounded-lg p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between flex-1">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <FolderSearch className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                  Access Control
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Assign employees to document teams and configure replacement windows.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => go('/documents/settings')}
              className="tap-feedback mt-5 w-full bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-800 text-xs sm:text-[13px] font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Team & policies</span>
              <ArrowUpRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}