import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  ArchiveRestore,
  Archive,
  FileText,
  RefreshCw,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Calendar,
  X,
  Camera,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import { useDocuments, useRefreshDocuments, useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';

const teams = ['PURCHASE_FG', 'PURCHASE_STORE', 'REWORK', 'VENDOR_REJECTION', 'CUSTOMER_REJECTION', 'PRODUCTION', 'SALES'];
const label = (v) =>
  ({
    SALES: 'Sales',
    PURCHASE_FG: 'Purchase FG',
    PURCHASE_STORE: 'Purchase Store',
    REWORK: 'Rework',
    VENDOR_REJECTION: 'Vender Rejection',
    CUSTOMER_REJECTION: 'Customer Rejection',
    PRODUCTION: 'Production',
  }[v] || v);

const statusBadgeOverlay = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-600/90 text-white';
    case 'DRAFT':
      return 'bg-amber-500/90 text-white';
    case 'ARCHIVED':
      return 'bg-slate-700/90 text-white';
    default:
      return 'bg-slate-600/90 text-white';
  }
};

const statusPillTable = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'DRAFT':
      return 'bg-amber-50 text-amber-700 border-amber-200/80';
    case 'ARCHIVED':
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
  }
};

export default function DocumentsPage() {
  const [sp, setSp] = useSearchParams();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [view, setView] = useState('grid');
  const [pageSize, setPageSize] = useState(20);
  const [showFilters, setShowFilters] = useState(false);

  const team = sp.get('team') || '';
  const page = Number(sp.get('page') || 1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      team: team || undefined,
      status: status || undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      page,
      page_size: pageSize,
    }),
    [debouncedSearch, team, status, fromDate, toDate, page, pageSize]
  );

  const { data, isLoading, error, refetch } = useDocuments(params);
  const { data: capabilities } = useDocumentDashboard();
  const refresh = useRefreshDocuments();
  const nav = useNavigate();

  const rows = data?.results || [];
  const canArchive = !!(capabilities?.is_admin || capabilities?.is_account_member);
  const visibleTeams = (capabilities?.is_admin || capabilities?.is_account_member)
    ? teams
    : teams.filter((t) => (capabilities?.assigned_teams || []).includes(t));
  const total = data?.count ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const activeFilterCount = [status, fromDate, toDate].filter(Boolean).length;

  function update(values) {
    const next = {};
    const nextTeam = values.team !== undefined ? values.team : team;
    if (nextTeam) next.team = nextTeam;
    const p = values.page ?? 1;
    if (p > 1) next.page = String(p);
    setSp(next);
  }

  function clearFilters() {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setFromDate('');
    setToDate('');
    setSp({});
  }

  async function archive(e, d) {
    e.stopPropagation();
    try {
      if (d.status === 'ARCHIVED') await documentsApi.restore(d.id);
      else await documentsApi.archive(d.id);
      toast.success(d.status === 'ARCHIVED' ? 'Document restored' : 'Document archived');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Action failed');
    }
  }

  const preview = (d) => d.preview_url;

  return (
    <div className="space-y-4">
      {/* Top Title Bar (Proper mobile alignment, zero clipping) */}

       <MobilePageHeader title = "Galary"/>
     
      {/* Horizontal Department Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
        <button
          onClick={() => update({ team: '', page: 1 })}
          className={`tap-feedback shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
            team === ''
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          All Albums
        </button>
        {visibleTeams.map((t) => (
          <button
            key={t}
            onClick={() => update({ team: t, page: 1 })}
            className={`tap-feedback shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
              team === t
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {label(t)}
          </button>
        ))}
      </div>

      {/* Search + Filter & Grid/List Switcher */}
      <div className="bg-white border border-slate-200/80 rounded-lg p-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                update({ page: 1 });
              }}
              placeholder="Search ID, employee, team…"
              className="w-full h-9 pl-9 pr-7 rounded-lg bg-slate-50/80 border border-slate-200/90 text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch('');
                  update({ page: 1 });
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`tap-feedback h-9 px-2.5 sm:px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200/90 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Grid vs List View Switcher */}
          <div className="flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/70 shrink-0">
            <button
              onClick={() => setView('grid')}
              title="Gallery Grid View"
              className={`tap-feedback w-8 h-8 rounded-md flex items-center justify-center transition-all ${
                view === 'grid'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              title="Detailed Table View"
              className={`tap-feedback w-8 h-8 rounded-md flex items-center justify-center transition-all ${
                view === 'list'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Filter Chips Summary (when collapsed) */}
        {!showFilters && (activeFilterCount > 0 || team) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
            <span className="text-slate-400 font-medium mr-1">Active:</span>
            {team && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                Team: {label(team)}
                <button onClick={() => update({ team: '', page: 1 })}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {status && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                Status: {status}
                <button onClick={() => setStatus('')}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {fromDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                From: {fromDate}
                <button onClick={() => setFromDate('')}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {toDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                To: {toDate}
                <button onClick={() => setToDate('')}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className="ml-auto text-rose-600 hover:text-rose-700 font-medium"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Expanded Filter Panel */}
        {showFilters && (
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    update({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                >
                  <option value="">All statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">From date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    update({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">To date</label>
                <input
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    update({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              {(activeFilterCount > 0 || team || search) ? (
                <button
                  onClick={clearFilters}
                  className="tap-feedback text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Reset all filters
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">Filter records by status or bill date</span>
              )}
              <button
                onClick={() => setShowFilters(false)}
                className="tap-feedback px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Card */}
      <div className="">
        {/* Subheader Count & Rows Per Page */}
        <div className="px-3.5 sm:px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
          <div className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-800">{rows.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{total}</span> records
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                update({ page: 1 });
              }}
              className="border border-slate-200 rounded-md px-2 py-1 bg-white text-xs font-medium text-slate-700 outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* Error / Loading / Empty / Grid / Table */}
        {error ? (
          <div className="py-14 px-4 text-center text-xs sm:text-sm font-medium text-rose-600">
            {error.response?.data?.detail || error.message}
          </div>
        ) : isLoading ? (
          <div className="p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[...Array(8)].map((_, idx) => (
              <div key={idx} className="rounded-lg border border-slate-100 overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-slate-100" />
                <div className="p-2.5 space-y-1.5">
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                  <div className="h-2.5 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : !rows.length ? (
          <div className="py-14 px-4 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">No documents found</h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Try clearing your filters or scan a new bill using your phone camera.
            </p>
            {(activeFilterCount > 0 || team || search) && (
              <button
                onClick={clearFilters}
                className="tap-feedback mt-3.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : view === 'grid' ? (
          /* CLEAN PHOTO GALLERY GRID */
          <div className="p-2.5 sm:p-4 grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2.5 sm:gap-3.5">
            {rows.map((d) => (
              <article
                key={d.id}
                onClick={() => nav(`/documents/${d.id}`)}
                className="tap-feedback group relative rounded-lg border border-slate-200/80 bg-white overflow-hidden hover:shadow-sm hover:border-blue-300 transition-all cursor-pointer flex flex-col"
              >
                {/* Photo Thumbnail Container */}
                <div className="relative aspect-[3/4] bg-slate-100 overflow-hidden flex items-center justify-center">
                  {preview(d) ? (
                    <img
                      loading="lazy"
                      src={preview(d)}
                      alt={`Document ${d.id}`}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400">
                      <ImageIcon className="w-7 h-7" />
                      <span className="text-[10px]">No preview</span>
                    </div>
                  )}

                  {/* Bottom gradient for readable text */}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />

                  {/* Top-Left Status Badge */}
                  <span
                    className={`absolute top-2 left-2 text-[10px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-md backdrop-blur-xs ${statusBadgeOverlay(
                      d.status
                    )}`}
                  >
                    {d.status}
                  </span>

                  {/* Top-Right Page Count Pill */}
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Layers className="w-3 h-3 text-blue-200" />
                    <span>{d.page_count}</span>
                  </div>

                  {/* Bottom Overlay Info */}
                  <div className="absolute bottom-2 inset-x-2.5 text-white">
                    <div className="text-xs font-semibold tracking-tight">
                      DOC-{String(d.id).padStart(5, '0')}
                    </div>
                    <div className="text-[10px] text-slate-200">
                      {label(d.team)}
                    </div>
                  </div>
                </div>

                {/* Clean Card Footer */}
                <div className="p-2.5 bg-white flex items-center justify-between gap-1.5 border-t border-slate-100">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-800 truncate">
                      {d.uploaded_by_name || 'Employee'}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {d.document_date || new Date(d.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {canArchive && (
                    <button
                      onClick={(e) => archive(e, d)}
                      title={d.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
                      className="tap-feedback w-7 h-7 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-600 border border-slate-200/70 flex items-center justify-center shrink-0"
                    >
                      {d.status === 'ARCHIVED' ? (
                        <ArchiveRestore className="w-3.5 h-3.5" />
                      ) : (
                        <Archive className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* DETAILED TABLE VIEW */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Document</th>
                  <th className="py-2.5 px-4">Team</th>
                  <th className="py-2.5 px-4">Uploaded By</th>
                  <th className="py-2.5 px-4">Pages</th>
                  <th className="py-2.5 px-4">Bill Date</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
                {rows.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => nav(`/documents/${d.id}`)}
                    className="hover:bg-blue-50/30 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-11 rounded-md bg-slate-100 border border-slate-200/80 overflow-hidden flex items-center justify-center shrink-0">
                          {preview(d) ? (
                            <img src={preview(d)} loading="lazy" alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FileText className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">
                            DOC-{String(d.id).padStart(5, '0')}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {new Date(d.created_at).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">{label(d.team)}</td>
                    <td className="py-2.5 px-4 text-slate-600">{d.uploaded_by_name || '—'}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">
                      {d.uploaded_page_count ?? 0} / {d.page_count}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{d.document_date || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusPillTable(
                          d.status
                        )}`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => nav(`/documents/${d.id}`)}
                          title="Open document"
                          className="tap-feedback p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canArchive && (
                          <button
                            onClick={(e) => archive(e, d)}
                            title={d.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
                            className="tap-feedback p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                          >
                            {d.status === 'ARCHIVED' ? (
                              <ArchiveRestore className="w-4 h-4" />
                            ) : (
                              <Archive className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-3.5 sm:px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <span className="text-xs text-slate-500">
            Page <span className="font-medium text-slate-800">{page}</span> of{' '}
            <span className="font-medium text-slate-800">{pages}</span> · {total} total records
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              disabled={!data?.previous || isLoading}
              onClick={() => update({ page: page - 1 })}
              className="tap-feedback flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              disabled={!data?.next || isLoading}
              onClick={() => update({ page: page + 1 })}
              className="tap-feedback flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
