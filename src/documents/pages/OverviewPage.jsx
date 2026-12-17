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
  Filter,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';

const DEPARTMENT_META = {
  PURCHASE_FG: {
    label: 'Purchase FG',
    short: 'Pur. FG',
    bar: '#10b981',
    bg: 'bg-emerald-500',
    softBg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  PURCHASE_STORE: {
    label: 'Purchase Store',
    short: 'Store',
    bar: '#0d9488',
    bg: 'bg-teal-500',
    softBg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
  },
  REWORK: {
    label: 'Rework',
    short: 'Rework',
    bar: '#f59e0b',
    bg: 'bg-amber-500',
    softBg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  VENDOR_REJECTION: {
    label: 'Vendor Rejection',
    short: 'Vendor Rej.',
    bar: '#a855f7',
    bg: 'bg-purple-500',
    softBg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
  },
  CUSTOMER_REJECTION: {
    label: 'Customer Rejection',
    short: 'Cust. Rej.',
    bar: '#f43f5e',
    bg: 'bg-rose-500',
    softBg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  PRODUCTION: {
    label: 'Production',
    short: 'Prod.',
    bar: '#64748b',
    bg: 'bg-slate-500',
    softBg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
  SALES: {
    label: 'Sales',
    short: 'Sales',
    bar: '#2563eb',
    bg: 'bg-blue-600',
    softBg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
};

export default function OverviewPage() {
  const { data, isLoading, error, refetch } = useDocumentDashboard();
  const go = useNavigate();
  const [selectedDept, setSelectedDept] = useState(null);
  const [sortByCount, setSortByCount] = useState(true);

  const metrics = [
    {
      label: 'Total documents',
      value: data?.total_documents ?? 0,
      sub: 'All records in scope',
      Icon: Files,
      iconWrap: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
      badge: 'text-blue-600 bg-blue-50',
      onClick: () => go('/documents/list'),
    },
    {
      label: 'Uploaded today',
      value: data?.today_uploads ?? 0,
      sub: 'Added today',
      Icon: FileCheck2,
      iconWrap: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
      badge: 'text-emerald-600 bg-emerald-50',
      onClick: () => go('/documents/list'),
    },
    {
      label: 'Draft documents',
      value: data?.draft_documents ?? 0,
      sub: 'Pending action',
      Icon: FolderClock,
      iconWrap: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
      badge: 'text-amber-600 bg-amber-50',
      onClick: () => go('/documents/list?status=DRAFT'),
    },
    {
      label: 'Archived',
      value: data?.archived_documents ?? 0,
      sub: 'Moved to archive',
      Icon: Archive,
      iconWrap: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
      badge: 'text-violet-600 bg-violet-50',
      onClick: () => go('/documents/list?status=ARCHIVED'),
    },
  ];

  const rawChartItems = Object.entries(DEPARTMENT_META).map(([key, meta]) => {
    const count = data?.by_type?.find((x) => x.team === key)?.count ?? 0;
    return { key, count, ...meta };
  });

  const chartItems = sortByCount
    ? [...rawChartItems].sort((a, b) => b.count - a.count)
    : rawChartItems;

  const totalByType = rawChartItems.reduce((acc, item) => acc + item.count, 0);
  const maxCount = Math.max(1, ...rawChartItems.map((item) => item.count));
  const inspectedItem =
    rawChartItems.find((item) => item.key === selectedDept) || null;

  function handleDeptSelect(key) {
    if (selectedDept === key) {
      go(`/documents/list?team=${key}`);
      return;
    }
    setSelectedDept(key);
  }

  // Desktop SVG Vertical Bar Chart Geometry (short labels = zero overlap)
  const svgWidth = 640;
  const svgHeight = 230;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 26;
  const padBottom = 36;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const slotW = plotW / chartItems.length;
  const barW = Math.min(46, Math.max(26, slotW * 0.48));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="space-y-4 sm:space-y-5 pb-24 lg:pb-8">
      <MobilePageHeader title="Overview" subtitle="Document & bill insights" />

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs font-medium shadow-2xs">
          <span>Unable to load dashboard. {error.message}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="active:scale-95 transition bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Metric Cards - App Style */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map(({ label, value, sub, Icon, iconWrap, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="active:scale-[0.98] transition-all group bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-3.5 sm:p-4 text-left shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconWrap}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
            </div>

            <div className="mt-3">
              <div className="text-[11px] sm:text-xs font-medium text-slate-500 leading-tight">
                {label}
              </div>
              <div className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight mt-0.5 tabular-nums leading-none">
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-400 my-1" />
                ) : (
                  value
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1.5 leading-snug">
                {sub}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Department Analytics Card */}
        <section className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-[15px] font-bold text-slate-900 truncate">
                  Documents by department
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                  <strong className="text-slate-700 tabular-nums">{totalByType}</strong> total across {chartItems.length} teams
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSortByCount((v) => !v)}
                className="active:scale-95 transition text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600"
              >
                {sortByCount ? 'Top first' : 'Default'}
              </button>
              <button
                type="button"
                onClick={() => go('/documents/list')}
                className="active:scale-95 transition inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-2.5 sm:px-3 py-1.5 rounded-xl"
              >
                <span>All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
              <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
              <span>Loading insights…</span>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Selected Department Quick Action Bar */}
              {inspectedItem && (
                <div className="px-3 py-2.5 rounded-xl bg-slate-900 text-white flex items-center justify-between gap-2 text-xs shadow-sm animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/30"
                      style={{ backgroundColor: inspectedItem.bar }}
                    />
                    <span className="font-semibold truncate">
                      {inspectedItem.label}
                    </span>
                    <span className="text-slate-300 tabular-nums shrink-0">
                      • {inspectedItem.count} docs (
                      {totalByType > 0
                        ? Math.round((inspectedItem.count / totalByType) * 100)
                        : 0}
                      %)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => go(`/documents/list?team=${inspectedItem.key}`)}
                    className="active:scale-95 transition shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-bold"
                  >
                    <Filter className="w-3 h-3" />
                    <span>Open</span>
                  </button>
                </div>
              )}

              {/* DESKTOP ONLY: Clean Vertical Bar Chart with short labels */}
              <div className="hidden sm:block relative w-full bg-slate-50/70 border border-slate-200/70 rounded-2xl p-3">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-56 overflow-visible select-none"
                  role="img"
                  aria-label="Documents by department bar graph"
                >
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

                  {chartItems.map((item, idx) => {
                    const centerX = padLeft + slotW * idx + slotW / 2;
                    const x = centerX - barW / 2;
                    const barHeight =
                      item.count > 0 ? Math.max(10, (item.count / maxCount) * plotH) : 0;
                    const y = padTop + plotH - barHeight;
                    const isSelected = selectedDept === item.key;

                    return (
                      <g
                        key={item.key}
                        onClick={() => handleDeptSelect(item.key)}
                        className="cursor-pointer group"
                      >
                        <rect
                          x={padLeft + slotW * idx + 4}
                          y={padTop - 8}
                          width={Math.max(0, slotW - 8)}
                          height={plotH + 14}
                          rx="10"
                          fill={isSelected ? '#eff6ff' : 'transparent'}
                        />

                        <text
                          x={centerX}
                          y={Math.max(14, y - 8)}
                          textAnchor="middle"
                          className={`text-[12px] font-bold tabular-nums ${
                            isSelected ? 'fill-blue-700' : 'fill-slate-700'
                          }`}
                        >
                          {item.count}
                        </text>

                        {barHeight > 0 ? (
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={barHeight}
                            rx="8"
                            fill={item.bar}
                            opacity={selectedDept && !isSelected ? 0.35 : 1}
                            className="transition-all duration-300"
                          />
                        ) : (
                          <rect
                            x={x}
                            y={padTop + plotH - 4}
                            width={barW}
                            height={4}
                            rx="2"
                            fill="#e2e8f0"
                          />
                        )}

                        <text
                          x={centerX}
                          y={svgHeight - 10}
                          textAnchor="middle"
                          className={`text-[11px] font-semibold transition-colors ${
                            isSelected ? 'fill-blue-700' : 'fill-slate-600'
                          }`}
                        >
                          {item.short}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* MOBILE + DESKTOP: Stacked Horizontal Bar List (Zero Overlap / Zero Truncation) */}
              <div className="space-y-2">
                {chartItems.map((item) => {
                  const pct =
                    totalByType > 0 ? Math.round((item.count / totalByType) * 100) : 0;
                  const widthPct =
                    item.count > 0 ? Math.max(4, (item.count / maxCount) * 100) : 0;
                  const active = selectedDept === item.key;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleDeptSelect(item.key)}
                      className={`active:scale-[0.99] w-full text-left rounded-xl p-3 border transition-all ${
                        active
                          ? 'bg-blue-50/70 border-blue-300 shadow-2xs'
                          : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.bar }}
                          />
                          <span className="text-xs sm:text-[13px] font-semibold text-slate-800">
                            {item.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs sm:text-[13px] font-bold text-slate-900 tabular-nums">
                            {item.count}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200/80 px-1.5 py-0.5 rounded-md tabular-nums min-w-[36px] text-center">
                            {pct}%
                          </span>
                        </div>
                      </div>

                      {/* Clean Progress Bar Track */}
                      <div className="w-full h-2 rounded-full bg-slate-200/70 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: item.bar,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right Side Action Cards */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {data?.can_upload_documents && (
            <aside className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 text-white rounded-2xl p-5 shadow-[0_12px_28px_-10px_rgba(37,99,235,0.55)] flex flex-col justify-between">
              <div className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/10 blur-xl" />
              <div className="relative flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-blue-100 mb-0.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Quick action</span>
                  </div>
                  <h2 className="text-sm sm:text-[15px] font-bold">
                    Instant bill scanner
                  </h2>
                  <p className="text-xs text-blue-100/90 leading-relaxed mt-1">
                    Capture multi-page bills with your rear camera. Auto-compressed up to 50 pages.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => go('/documents/upload')}
                className="relative active:scale-[0.98] mt-5 w-full bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs sm:text-[13px] py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Open Camera &amp; Scan</span>
              </button>
            </aside>
          )}

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] flex flex-col justify-between flex-1">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <FolderSearch className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900">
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
              className="active:scale-[0.98] mt-5 w-full bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-800 text-xs sm:text-[13px] font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all"
            >
              <span>Team &amp; policies</span>
              <ArrowUpRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}