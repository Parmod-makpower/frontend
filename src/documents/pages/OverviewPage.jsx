import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  Camera,
  Images,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react';
import { useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';
import '../documents.css';

const DEPARTMENT_META = {
  PURCHASE_STORE: { label: 'Purchase Store', color: '#0d9488' },
  RM_STORE: {label: 'RM Store', color: '#ea580c'},
  REWORK: { label: 'Rework', color: '#d97706' },
  PRODUCTION: { label: 'Production', color: '#334155' },
  PURCHASE_FG: { label: 'Purchase FG', color: '#10b981' },
  VENDOR_REJECTION: { label: 'Vendor Rejection', color: '#8b5cf6' },
  CUSTOMER_REJECTION: { label: 'Customer Rejection', color: '#e11d48' },
  RM_SALE: { label: 'RM Sale', color: '#0891b2' },
  FG_SALE: { label: 'FG Sale', color: '#2563eb' },
  REWORK_SALE: { label: 'Rework Sale', color: '#d97706' },
  // SALES: { label: 'Sales (Legacy)', color: '#64748b' },
};

export default function OverviewPage() {
  const { data, isLoading, error, refetch } = useDocumentDashboard();
  const navigate = useNavigate();
  const [sortDesc, setSortDesc] = useState(true);

  const stats = useMemo(() => {
    const total = data?.total_documents ?? 0;
    const uploadedToday = data?.today_uploads ?? 0;
    const todayPercent = total > 0 ? Math.min(100, Math.round((uploadedToday / total) * 100)) : 0;

    const byTypeMap = new Map(
      (data?.by_type || []).map((row) => [row.team, Number(row.count || 0)])
    );

    const teams = Object.entries(DEPARTMENT_META).map(([key, meta]) => {
      const count = byTypeMap.get(key) ?? 0;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        key,
        name: meta.label,
        count,
        percent,
        color: meta.color,
      };
    });

    const activeTeams = teams.filter((t) => t.count > 0).length;
    teams.sort((a, b) => (sortDesc ? b.count - a.count : a.count - b.count));

    return {
      total,
      uploadedToday,
      todayPercent,
      activeTeams,
      totalTeams: teams.length,
      teams,
    };
  }, [data, sortDesc]);

  return (
    <div className="doc-app-shell space-y-3 pb-4">
      <MobilePageHeader title="Overview" subtitle="Document activity & summary" />

      {error && (
        <div className="bg-white border border-rose-200 rounded-xl p-3 text-rose-700 flex items-center justify-between gap-2 text-xs font-medium">
          <span>Unable to load dashboard. {error.message}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="doc-pressable px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Top 2 KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="doc-pressable bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-3.5 text-left transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 leading-snug">
              Total Documents
            </span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FileText className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 tabular-nums leading-none">
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
            ) : (
              stats.total
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-2.5 truncate">
            Active across {stats.totalTeams} teams
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="doc-pressable bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-3.5 text-left transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 leading-snug">
              Uploaded Today
            </span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 tabular-nums leading-none">
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
            ) : (
              stats.uploadedToday
            )}
          </div>
          <p className="text-[11px] text-emerald-600 font-medium mt-2.5 truncate tabular-nums">
            {stats.total > 0 ? `${stats.todayPercent}% of total docs` : 'No docs yet'}
          </p>
        </button>
      </div>

      {/* Sync / Active Teams Status Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 leading-snug truncate">
              Active Teams · {stats.activeTeams} of {stats.totalTeams} active
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              All departments connected · Live count
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 shrink-0"
        >
          View
        </button>
      </div>

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {data?.can_upload_documents !== false && (
          <button
            type="button"
            onClick={() => navigate('/documents/upload')}
            className="doc-pressable h-11 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>Scan Bill</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className={`doc-pressable h-11 rounded-xl bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold border border-slate-200/90 flex items-center justify-center gap-2 transition-colors ${
            data?.can_upload_documents === false ? 'col-span-2' : ''
          }`}
        >
          <Images className="w-4 h-4 text-slate-600" />
          <span>Open Gallery</span>
        </button>
      </div>

      {/* Documents by Department Card */}
      <section className="bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 leading-tight">
              Documents by Department
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              {stats.total} total across {stats.totalTeams} teams
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSortDesc((prev) => !prev)}
            className="doc-pressable inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 shrink-0"
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>{sortDesc ? 'Top first' : 'Low first'}</span>
          </button>
        </div>

        <div className="space-y-3">
          {stats.teams.map((team) => {
            const widthPct = Math.max(team.percent, team.count > 0 ? 4 : 0);
            return (
              <button
                key={team.key}
                type="button"
                onClick={() => navigate(`/documents/list?team=${team.key}`)}
                className="w-full text-left group rounded-lg hover:bg-slate-50/80 py-1 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-medium text-slate-800 flex items-center gap-2 min-w-0 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: team.color }}
                    />
                    <span className="truncate">{team.name}</span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-semibold text-slate-900">{team.count}</span>
                    <span className="text-[11px] text-slate-400 w-[32px] text-right">
                      {team.percent}%
                    </span>
                  </span>
                </div>

                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: team.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}