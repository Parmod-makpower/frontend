import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Check,
  Trash2,
  X,
  CheckSquare,
  Square,
  Layers,
  RefreshCw,
  FileText,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Archive,
  ArchiveRestore,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import { useDocuments, useRefreshDocuments, useDocumentDashboard } from '../hooks/useDocuments';
import MobilePageHeader from '../../components/MobilePageHeader';
import '../documents.css';

const ALBUMS = [
  { key: '', label: 'All Albums' },
  { key: 'PURCHASE_FG', label: 'Purchase FG' },
  { key: 'PURCHASE_STORE', label: 'Purchase Store' },
  { key: 'RM_STORE', label: 'RM Store' },
  { key: 'REWORK', label: 'Rework' },
  { key: 'PRODUCTION', label: 'Production' },
  { key: 'VENDOR_REJECTION', label: 'Vendor Rejection' },
  { key: 'CUSTOMER_REJECTION', label: 'Customer Rejection' },
  { key: 'RM_SALE', label: 'RM Sale' },
  { key: 'FG_SALE', label: 'FG Sale' },
  { key: 'REWORK_SALE', label: 'Rework Sale' },
  // { key: 'SALES', label: 'Sales (Legacy)' },
];

export default function DocumentsPage() {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const refresh = useRefreshDocuments();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [pageSize, setPageSize] = useState(20);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);

  const longPressTimerRef = useRef(null);
  const longPressTriggeredRef = useRef(false);

  const activeTeam = sp.get('team') || '';
  const page = Number(sp.get('page') || 1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    };
  }, []);

  const params = useMemo(
    () => ({
      search: debouncedQuery || undefined,
      team: activeTeam || undefined,
      status: status || undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      page,
      page_size: pageSize,
    }),
    [debouncedQuery, activeTeam, status, fromDate, toDate, page, pageSize]
  );

  const { data, isLoading, isFetching, error, refetch } = useDocuments(params);
  const { data: capabilities } = useDocumentDashboard();

  const rows = data?.results || [];
  const canDelete = !!capabilities?.is_admin;
  const canArchive = !!(capabilities?.is_admin || capabilities?.is_account_member);
  const total = data?.count ?? rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const activeFilterCount = [status, fromDate, toDate].filter(Boolean).length;

  const allSelected = rows.length > 0 && selectedIds.length === rows.length;

  function updateSp(values) {
    const next = {};
    const nextTeam = values.team !== undefined ? values.team : activeTeam;
    if (nextTeam) next.team = nextTeam;
    const p = values.page ?? 1;
    if (p > 1) next.page = String(p);
    setSp(next);
  }

  function clearFilters() {
    setQuery('');
    setDebouncedQuery('');
    setStatus('');
    setFromDate('');
    setToDate('');
    setSelectedIds([]);
    setSp({});
  }

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((d) => d.id));
    }
  }

  function startLongPress(docId) {
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setSelectMode(true);
      setSelectedIds((prev) => (prev.includes(docId) ? prev : [...prev, docId]));
      if (navigator.vibrate) {
        navigator.vibrate(25);
      }
    }, 450);
  }

  function cancelLongPress() {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  async function handleArchive(e, doc) {
    e.stopPropagation();
    try {
      if (doc.status === 'ARCHIVED') await documentsApi.restore(doc.id);
      else await documentsApi.archive(doc.id);
      toast.success(doc.status === 'ARCHIVED' ? 'Document restored' : 'Document archived');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Action failed');
    }
  }

  async function handleDeleteSelected() {
    if (!selectedIds.length || deleting) return;
    if (!canDelete) {
      toast.error('Only Admin can delete albums');
      return;
    }
    const confirmMsg =
      selectedIds.length === 1
        ? `Delete DOC-${String(selectedIds[0]).padStart(5, '0')} and all images inside it?`
        : `Delete ${selectedIds.length} selected albums and all images inside them?`;
    if (!window.confirm(`${confirmMsg} This cannot be undone.`)) return;

    setDeleting(true);
    try {
      await documentsApi.bulkDelete(selectedIds);
      toast.success(`Deleted ${selectedIds.length} item(s)`);
      setSelectedIds([]);
      setSelectMode(false);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Unable to delete selected items');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="doc-app-shell space-y-2.5">
      <MobilePageHeader
        title={selectMode ? `${selectedIds.length} Selected` : 'Gallery'}
        subtitle={
          selectMode ? 'Tap photos to select · Hold to multi-select' : `${total} records`
        }
      />

      {/* Album Filter Chips (Clean scrollable strip without horizontal bar) */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto doc-no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {ALBUMS.map((album) => {
          const active = activeTeam === album.key;
          return (
            <button
              key={album.label}
              type="button"
              onClick={() => {
                setSelectedIds([]);
                updateSp({ team: album.key, page: 1 });
              }}
              className={`doc-pressable shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {album.label}
            </button>
          );
        })}
      </div>

      {/* Search + Filters + Select Button */}
      <div className="doc-card p-2.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateSp({ page: 1 });
              }}
              placeholder="Search ID, team, or user..."
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-slate-50 border border-slate-200 text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDebouncedQuery('');
                  updateSp({ page: 1 });
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`doc-pressable h-9 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1 shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (selectMode) {
                setSelectMode(false);
                setSelectedIds([]);
              } else {
                setSelectMode(true);
              }
            }}
            className={`hidden md:inline doc-pressable px-3 h-9 rounded-lg text-xs font-semibold border shrink-0 transition-colors ${
              selectMode
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {selectMode ? 'Done' : 'Select'}
          </button>
        </div>

        {/* Expanded Filter Panel */}
        {showFilters && (
          <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    updateSp({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                >
                  <option value="">All statuses</option>
                  <option value="ACTIVE">Active</option>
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
                    updateSp({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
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
                    updateSp({ page: 1 });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Record Count & Per Page */}
      <div className="flex items-center justify-between px-0.5 text-xs text-slate-500">
        <div className="flex items-center gap-2 tabular-nums">
          <span>
            Showing <strong className="text-slate-800">{rows.length}</strong> of{' '}
            <strong className="text-slate-800">{total}</strong>
          </span>
          {!isLoading && isFetching && (
            <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              updateSp({ page: 1 });
            }}
            className="border border-slate-200 rounded-md px-1.5 py-0.5 bg-white text-xs font-semibold text-slate-700 outline-none"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Select All Bar */}
      {selectMode && rows.length > 0 && (
        <div className="px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-xs font-semibold text-blue-700"
          >
            {allSelected ? (
              <CheckSquare className="w-4 h-4" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>
          <span className="text-[11px] font-medium text-blue-600 tabular-nums">
            {selectedIds.length} of {rows.length}
          </span>
        </div>
      )}

      {/* Error / Loading / Empty / 3-Column Mobile Photo Grid */}
      {error ? (
        <div className="doc-card p-6 text-center space-y-2.5">
          <p className="text-xs font-medium text-rose-600">
            {error.response?.data?.detail || error.message || 'Failed to load gallery'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="doc-pressable px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-lg bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="doc-card py-12 px-4 text-center">
          <FileText className="w-6 h-6 text-slate-400 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-700">No documents found</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Try another album or clear your filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5">
          {rows.map((doc) => {
            const isSelected = selectedIds.includes(doc.id);
            const thumb = doc.preview_url || '';
            const pageCount = doc.page_count || 1;
            const code = `DOC-${String(doc.id).padStart(5, '0')}`;
            const teamName =
              ALBUMS.find((a) => a.key === doc.team)?.label || doc.team || 'General';

            return (
              <div
                key={doc.id}
                onPointerDown={() => startLongPress(doc.id)}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onPointerCancel={cancelLongPress}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!selectMode) {
                    setSelectMode(true);
                    setSelectedIds((prev) => (prev.includes(doc.id) ? prev : [...prev, doc.id]));
                  }
                }}
                onClick={() => {
                  if (longPressTriggeredRef.current) {
                    longPressTriggeredRef.current = false;
                    return;
                  }
                  if (selectMode) {
                    toggleSelect(doc.id);
                  } else {
                    navigate(`/documents/${doc.id}`);
                  }
                }}
                className={`doc-pressable relative aspect-[4/5] rounded-lg overflow-hidden bg-slate-200 border text-left cursor-pointer select-none transition-transform ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-500/40 scale-[0.98]'
                    : 'border-slate-200'
                }`}
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt={code}
                    className="w-full h-full object-cover pointer-events-none"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-[11px]">
                    No image
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-1.5 pt-5">
                  <p className="text-[10px] font-semibold text-white truncate leading-tight">
                    {code}
                  </p>
                  <p className="text-[9px] text-white/80 truncate leading-tight">
                    {teamName}
                  </p>
                </div>

                {pageCount > 1 && (
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[9px] font-semibold flex items-center gap-0.5 tabular-nums">
                    <Layers className="w-2.5 h-2.5" />
                    {pageCount}
                  </span>
                )}

                {!selectMode && canArchive && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => handleArchive(e, doc)}
                    title={doc.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
                    className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-black/55 text-white flex items-center justify-center"
                  >
                    {doc.status === 'ARCHIVED' ? (
                      <ArchiveRestore className="w-3 h-3" />
                    ) : (
                      <Archive className="w-3 h-3" />
                    )}
                  </button>
                )}

                {selectMode && (
                  <span
                    className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center border ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-black/35 border-white/80 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="doc-card px-3 py-2 flex items-center justify-between text-xs text-slate-600">
          <span className="tabular-nums">
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!data?.previous || isFetching}
              onClick={() => updateSp({ page: page - 1 })}
              className="doc-pressable px-2.5 py-1 rounded-md border border-slate-200 bg-white disabled:opacity-40 flex items-center gap-1 font-medium"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={!data?.next || isFetching}
              onClick={() => updateSp({ page: page + 1 })}
              className="doc-pressable px-2.5 py-1 rounded-md border border-slate-200 bg-white disabled:opacity-40 flex items-center gap-1 font-medium"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Contextual Bottom Action Bar in Select Mode */}
      {selectMode && selectedIds.length > 0 && (
        <div className="fixed bottom-20 inset-x-0 z-40 px-3">
          <div className="max-w-md mx-auto bg-slate-900 text-white rounded-xl border border-slate-700 px-3 py-2.5 flex items-center justify-between">
            <span className="text-xs font-medium tabular-nums">
              {selectedIds.length} item{selectedIds.length > 1 ? 's' : ''} selected
            </span>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteSelected}
              className="doc-pressable flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {deleting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}