import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  CalendarCheck,
  Users,
  Camera,
  Images,
  ArrowUpDown,
  ChevronRight,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';
import '../documents.css';

const DEPARTMENT_META = {
  PURCHASE_STORE: { label: 'Purchase Store', color: '#0ea5e9', badgeBg: '#e0f2fe', badgeText: '#0369a1' },
  REWORK: { label: 'Rework', color: '#f59e0b', badgeBg: '#fef3c7', badgeText: '#b45309' },
  PRODUCTION: { label: 'Production', color: '#64748b', badgeBg: '#f1f5f9', badgeText: '#334155' },
  PURCHASE_FG: { label: 'Purchase FG', color: '#10b981', badgeBg: '#d1fae5', badgeText: '#047857' },
  VENDOR_REJECTION: { label: 'Vendor Rejection', color: '#ef4444', badgeBg: '#fee2e2', badgeText: '#b91c1c' },
  CUSTOMER_REJECTION: { label: 'Customer Rejection', color: '#ec4899', badgeBg: '#fce7f3', badgeText: '#be185d' },
  SALES: { label: 'Sales', color: '#2563eb', badgeBg: '#dbeafe', badgeText: '#1d4ed8' },
};

export default function OverviewPage() {
  const { data, isLoading, error, refetch } = useDocumentDashboard();
  const navigate = useNavigate();
  const [sortDesc, setSortDesc] = useState(true);
  const [onlyActive, setOnlyActive] = useState(false);

  const stats = useMemo(() => {
    const total = data?.total_documents ?? 0;
    const uploadedToday = data?.today_uploads ?? 0;
    const todayShare = total > 0 ? Math.min(100, Math.round((uploadedToday / total) * 100)) : 0;

    const byTypeMap = new Map(
      (data?.by_type || []).map((row) => [row.team, Number(row.count || 0)])
    );

    const allTeams = Object.entries(DEPARTMENT_META).map(([key, meta]) => {
      const count = byTypeMap.get(key) ?? 0;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        key,
        name: meta.label,
        count,
        percent,
        color: meta.color,
        badgeBg: meta.badgeBg,
        badgeText: meta.badgeText,
      };
    });

    const sortedByCount = [...allTeams].sort((a, b) => b.count - a.count);
    const topTeam = sortedByCount[0]?.count > 0 ? sortedByCount[0] : null;
    const activeTeams = allTeams.filter((t) => t.count > 0).length;

    const filteredTeams = (onlyActive ? allTeams.filter((t) => t.count > 0) : allTeams).sort(
      (a, b) => (sortDesc ? b.count - a.count : a.count - b.count)
    );

    return {
      total,
      uploadedToday,
      todayShare,
      activeTeams,
      totalDepartments: allTeams.length,
      topTeam,
      teams: filteredTeams,
    };
  }, [data, sortDesc, onlyActive]);

  return (
    <div className="doc-app-shell space-y-3">
      <MobilePageHeader title="Overview" subtitle="Document activity & summary" />

      {error && (
        <div className="doc-card p-3 border-rose-200 bg-rose-50 text-rose-700 flex items-center justify-between gap-2 text-xs font-medium">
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

      {/* 2-Column Flat KPI Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="doc-card doc-pressable p-3.5 text-left hover:border-blue-300 relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[3px] bg-blue-600" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Total Docs
            </span>
            <span className="w-7 h-7 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <FileText className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-slate-900 leading-none tabular-nums">
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
            ) : (
              stats.total
            )}
          </div>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-[11px] text-slate-500">All in scope</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="doc-card doc-pressable p-3.5 text-left hover:border-emerald-300 relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[3px] bg-emerald-600" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Today
            </span>
            <span className="w-7 h-7 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <CalendarCheck className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[26px] font-bold text-slate-900 leading-none tabular-nums">
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
              ) : (
                stats.uploadedToday
              )}
            </span>
            {!isLoading && stats.total > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold tabular-nums">
                {stats.todayShare}%
              </span>
            )}
          </div>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-[11px] text-emerald-700 font-medium">
              Uploaded today
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </button>
      </div>

      {/* Quick Insights Strip */}
      <div className="doc-card px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 shrink-0">
            <Users className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-slate-900 leading-tight truncate tabular-nums">
              {stats.activeTeams} of {stats.totalDepartments} Active Teams
            </p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {stats.topTeam ? (
                <span className="inline-flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-blue-600 shrink-0" />
                  Top: <strong className="text-slate-700">{stats.topTeam.name}</strong> ({stats.topTeam.count})
                </span>
              ) : (
                'Departments with uploaded bills'
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className="text-[12px] font-semibold text-blue-600 flex items-center gap-0.5 hover:text-blue-700 shrink-0"
        >
          Gallery <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        {data?.can_upload_documents !== false && (
          <button
            type="button"
            onClick={() => navigate('/documents/upload')}
            className="doc-pressable flex items-center justify-center gap-2 h-11 rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold border border-blue-700"
          >
            <Camera className="w-4 h-4" />
            Scan / Upload
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate('/documents/list')}
          className={`doc-pressable flex items-center justify-center gap-2 h-11 rounded-[10px] bg-white hover:bg-slate-50 text-slate-800 text-[13px] font-semibold border border-slate-200 ${
            data?.can_upload_documents === false ? 'col-span-2' : ''
          }`}
        >
          <Images className="w-4 h-4 text-slate-600" />
          Open Gallery
        </button>
      </div>

      {/* Department Distribution Chart */}
      <section className="doc-card overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
          <div className="min-w-0">
            <h2 className="text-[13px] font-semibold text-slate-900 leading-tight">
              Documents by Department
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              Tap any department to open its bills
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setOnlyActive((prev) => !prev)}
              className={`doc-pressable px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition-colors ${
                onlyActive
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {onlyActive ? 'Active' : 'All'}
            </button>

            <button
              type="button"
              onClick={() => setSortDesc((prev) => !prev)}
              className="doc-pressable flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowUpDown className="w-3 h-3" />
              {sortDesc ? 'Top first' : 'Low first'}
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {stats.teams.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-slate-500">
              No active departments yet.
            </div>
          ) : (
            stats.teams.map((team) => {
              const hasDocs = team.count > 0;
              return (
                <button
                  key={team.key}
                  type="button"
                  onClick={() => navigate(`/documents/list?team=${team.key}`)}
                  className={`w-full px-3.5 py-2.5 text-left transition-colors group ${
                    hasDocs ? 'hover:bg-slate-50/90' : 'opacity-75 hover:opacity-100 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[12px] mb-1.5">
                    <span className="font-medium text-slate-800 flex items-center gap-2 min-w-0 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-[4px] shrink-0"
                        style={{ backgroundColor: team.color }}
                      />
                      <span className="truncate">{team.name}</span>
                    </span>

                    <span className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span
                        className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                        style={
                          hasDocs
                            ? { backgroundColor: team.badgeBg, color: team.badgeText }
                            : { backgroundColor: '#f1f5f9', color: '#94a3b8' }
                        }
                      >
                        {team.count}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 w-[32px] text-right">
                        {team.percent}%
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(team.percent, hasDocs ? 5 : 0)}%`,
                        backgroundColor: team.color,
                      }}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}