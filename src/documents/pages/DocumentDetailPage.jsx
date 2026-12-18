import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  Clock3,
  Download,
  FileText,
  History,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import { useDocumentDashboard } from '../hooks/useDocuments';
import { preparePage, putToR2 } from '../utils/imageTools';
import MobilePageHeader from '../../components/MobilePageHeader';
import { useAuth } from '../../context/AuthContext';

const nice = (s) =>
  ({
    SALES: 'Sales (Legacy)',
    RM_SALE: 'RM Sale',
    FG_SALE: 'FG Sale',
    REWORK_SALE: 'Rework Sale',
    PURCHASE_FG: 'Purchase FG',
    PURCHASE_STORE: 'Purchase Store',
    RM_STORE: 'RM Store',
    REWORK: 'Rework',
    VENDOR_REJECTION: 'Vender Rejection',
    CUSTOMER_REJECTION: 'Customer Rejection',
    PRODUCTION: 'Production',
  }[s] || s);

const statusBadge = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'ARCHIVED':
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
  }
};

export default function DocumentDetailPage() {
  const { id } = useParams();
  const { data: capabilities } = useDocumentDashboard();
  const canArchive = !!(capabilities?.is_admin || capabilities?.is_account_member);

  const [doc, setDoc] = useState(null);
  const [urls, setUrls] = useState({});
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [audit, setAudit] = useState([]);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const { user } = useAuth();
  const isAccess = !!(capabilities?.is_admin || capabilities?.is_account_member);
  const isAdmin = !!capabilities?.is_admin;
  const [deleteSelection, setDeleteSelection] = useState([]);
  const swipeStartRef = useRef(null);
  const swipeMovedRef = useRef(false);

  async function load() {
    try {
      const d = await documentsApi.detail(id);
      setDoc(d);
      setUrls(Object.fromEntries((d.pages || []).filter((p) => p.is_uploaded).map((p) => [p.id, {
        webp_url: p.webp_url,
        thumbnail_url: p.thumbnail_url || p.webp_url,
        original_url: p.webp_url,
      }])));
      if (!selected && d.pages?.length) {
        setSelected(d.pages.find((p) => p.is_uploaded)?.id || d.pages[0]?.id || null);
      }
      const [h, a] = await Promise.all([
        Promise.all(
          (d.pages || [])
            .filter((p) => p.is_uploaded)
            .map((p) =>
              documentsApi.history(p.id).then((x) => ({ page: p.id, items: x.results || x }))
            )
        ),
        documentsApi.audit(id),
      ]);
      setHistory(h);
      setAudit(a.results || a);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Unable to open document');
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    setZoomed(false);
  }, [selected, lightboxOpen]);

  async function replace() {
    if (!reason.trim()) return toast.error('Enter replacement reason');
    const fileInput = document.getElementById('doc-replace-file');
    const file = fileInput?.files?.[0];
    if (!file) return toast.error('Select a replacement photo');
    setBusy(true);
    try {
      const image = await preparePage(file);
      const session = await documentsApi.replaceUrl(selected);
      await putToR2(session.uploads.webp, image.webp);
      const keys = { webp: session.uploads.webp.key };
      await documentsApi.replaceConfirm(selected, {
        keys,
        reason,
      });
      toast.success('Page replaced. Previous version preserved.');
      setReplaceOpen(false);
      setReason('');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.detail || e.message || 'Replacement failed');
    } finally {
      setBusy(false);
    }
  }

  async function deleteSelectedPages() {
    if (!deleteSelection.length) return toast.error('Select at least one image');
    if (!window.confirm(`Permanently delete ${deleteSelection.length} selected image(s)?`)) return;
    setBusy(true);
    try {
      await documentsApi.deletePages(id, deleteSelection);
      toast.success('Selected image(s) deleted');
      setDeleteSelection([]);
      setSelected(null);
      await load();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Unable to delete selected images');
    } finally {
      setBusy(false);
    }
  }

  async function archive() {
    if (archiving) return;
    setArchiving(true);
    try {
      if (doc.status === 'ARCHIVED') await documentsApi.restore(id);
      else await documentsApi.archive(id);
      toast.success('Document status updated');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Action not permitted');
    } finally {
      setArchiving(false);
    }
  }

  if (!doc) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-medium">
        <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
        <span>Loading document…</span>
      </div>
    );
  }

  const pages = doc.pages || [];
  const activeIdx = pages.findIndex((p) => p.id === selected);
  const active = activeIdx >= 0 ? pages[activeIdx] : null;
  const current = urls[selected];
  const selectedHistory = history.find((h) => h.page === selected)?.items || [];
  const uploadedCount = pages.filter((p) => p.is_uploaded).length;

  function goPrevPage() {
    if (activeIdx > 0) setSelected(pages[activeIdx - 1].id);
  }

  function goNextPage() {
    if (activeIdx >= 0 && activeIdx < pages.length - 1) setSelected(pages[activeIdx + 1].id);
  }

  function onGalleryTouchStart(e) {
    swipeStartRef.current = e.touches?.[0]?.clientX ?? null;
  }

  function onGalleryTouchEnd(e) {
    if (swipeStartRef.current == null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? swipeStartRef.current;
    const delta = endX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (zoomed || Math.abs(delta) < 45) return;
    swipeMovedRef.current = true;
    if (delta < 0) goNextPage();
    else goPrevPage();
  }


  return (
    <div className="space-y-4 pb-6">
      <MobilePageHeader title="Gallery" />

      {/* FULLSCREEN PHOTO GALLERY LIGHTBOX */}
      {lightboxOpen && current && (
        <div className="fixed inset-0 z-999 bg-black flex flex-col justify-between select-none mb-0">
          <div className="pt-safe px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/85 to-transparent z-10 text-white">
            <button
              onClick={() => setLightboxOpen(false)}
              className="tap-feedback w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className="text-xs font-semibold">
                DOC-{String(doc.id).padStart(5, '0')} · Page {active?.page_number} of {pages.length}
              </div>
              <div className="text-[10px] text-white/70">{nice(doc.team)} Bill</div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoomed(!zoomed)}
                className="tap-feedback w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
                title={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
              <a
                href={current.webp_url || current.original_url}
                target="_blank"
                rel="noreferrer"
                className="tap-feedback w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white"
                title="Download / Open Original"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div
            onDoubleClick={() => setZoomed(!zoomed)}
            onTouchStart={onGalleryTouchStart}
            onTouchEnd={onGalleryTouchEnd}
            className="relative flex-1 flex items-center justify-center overflow-auto p-2 touch-pan-y"
          >
            <img
              src={current.webp_url || current.original_url}
              alt={`Page ${active?.page_number}`}
              className={`transition-transform duration-200 ${
                zoomed
                  ? 'scale-150 cursor-zoom-out'
                  : 'max-w-full max-h-full object-contain cursor-zoom-in'
              }`}
            />

            {activeIdx > 0 && (
              <button
                onClick={goPrevPage}
                className="tap-feedback fixed left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {activeIdx < pages.length - 1 && (
              <button
                onClick={goNextPage}
                className="tap-feedback fixed right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="pb-safe px-4 py-3 bg-gradient-to-t from-black via-black/90 to-transparent">
            <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar touch-pan-x">
              {pages.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p.id)}
                  className={`tap-feedback relative w-11 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    selected === p.id ? 'border-blue-400 scale-105' : 'border-transparent opacity-60'
                  }`}
                >
                  {urls[p.id]?.thumbnail_url || urls[p.id]?.webp_url ? (
                    <img
                      src={urls[p.id].thumbnail_url || urls[p.id].webp_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-800 flex items-center justify-center text-white text-[10px]">
                      {p.page_number}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COMPACT COHESIVE DOCUMENT HEADER CARD */}
      <div className="bg-white border border-slate-200/85 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-md">
              DOC-{String(doc.id).padStart(5, '0')}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadge(
                doc.status
              )}`}
            >
              {doc.status}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
            {nice(doc.team)} Bill
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Uploaded by{' '}
            <span className="font-medium text-slate-700">
              {doc.uploaded_by_name || 'Employee'}
            </span>{' '}
            · {new Date(doc.created_at).toLocaleString('en-IN')}
          </p>
        </div>

        {current && (
          <a
            href={current.webp_url || current.original_url}
            target="_blank"
            rel="noreferrer"
            title="Open Full Image"
            className="tap-feedback shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Open</span>
          </a>
        )}
      </div>

      {/* Main Viewer + Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Photo Viewer with Archive / Restore inside Section Header */}
        <section className="lg:col-span-8 bg-white border border-slate-200/85 rounded-xl p-3.5 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Document Pages</h2>
              <p className="text-xs text-slate-500">
                {uploadedCount} of {doc.page_count} pages uploaded 
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                {active ? `Page ${active.page_number} / ${pages.length}` : `${pages.length} Pages`}
              </span>

              {isAdmin && deleteSelection.length > 0 && (
                <button type="button" onClick={deleteSelectedPages} disabled={busy}
                  className="tap-feedback inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-xs font-medium text-white disabled:opacity-50">
                  <Trash2 className="w-3.5 h-3.5" /> Delete ({deleteSelection.length})
                </button>
              )}
              {canArchive && (
                <button
                  type="button"
                  disabled={archiving}
                  onClick={archive}
                  className="tap-feedback inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-medium text-slate-700 disabled:opacity-50"
                >
                  {doc.status === 'ARCHIVED' ? (
                    <>
                      <ArchiveRestore className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Restore</span>
                    </>
                  ) : (
                    <>
                      <Archive className="w-3.5 h-3.5 text-amber-600" />
                      <span>Archive</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div
            onTouchStart={onGalleryTouchStart}
            onTouchEnd={onGalleryTouchEnd}
            className="relative rounded-lg bg-slate-950 min-h-[300px] sm:min-h-[460px] flex items-center justify-center overflow-hidden group touch-pan-y"
          >
            {current ? (
              <>
                <img
                  onClick={() => {
                    if (swipeMovedRef.current) {
                      swipeMovedRef.current = false;
                      return;
                    }
                    setLightboxOpen(true);
                  }}
                  src={current.webp_url || current.original_url}
                  alt="Selected document page"
                  className="max-w-full max-h-[600px] object-contain cursor-zoom-in"
                />

                {activeIdx > 0 && (
                  <button
                    onClick={goPrevPage}
                    aria-label="Previous page"
                    className="tap-feedback absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                {activeIdx < pages.length - 1 && (
                  <button
                    onClick={goNextPage}
                    aria-label="Next page"
                    className="tap-feedback absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}

                <button
                  onClick={() => setLightboxOpen(true)}
                  className="tap-feedback absolute bottom-3 right-3 bg-black/65 hover:bg-black/85 text-white text-[11px] font-medium px-3 py-1.5 rounded-full backdrop-blur-xs flex items-center gap-1.5"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Tap to Zoom</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                <ImageIcon className="w-7 h-7" />
                <span>Page preview unavailable</span>
              </div>
            )}
          </div>

          {/* Horizontal Thumbnail Strip */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 touch-pan-x">
            {pages.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={`tap-feedback relative w-14 h-18 rounded-lg overflow-hidden shrink-0 border-2 transition-all bg-slate-100 ${
                  selected === p.id
                    ? 'border-blue-600 ring-2 ring-blue-600/15'
                    : 'border-slate-200 opacity-75 hover:opacity-100'
                }`}
              >
                <span className="absolute top-1 left-1 bg-slate-900/75 text-white text-[10px] font-medium px-1.5 rounded z-10">
                  {p.page_number}
                </span>
                {isAdmin && p.is_uploaded && (
                  <input type="checkbox" aria-label={`Select page ${p.page_number} for deletion`}
                    checked={deleteSelection.includes(p.id)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setDeleteSelection((old) => e.target.checked ? [...old, p.id] : old.filter((x) => x !== p.id))}
                    className="absolute bottom-1 right-1 z-20 h-4 w-4 accent-rose-600" />
                )}
                {urls[p.id]?.thumbnail_url || urls[p.id]?.webp_url ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={urls[p.id].thumbnail_url || urls[p.id].webp_url}
                    alt={`Page ${p.page_number}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <FileText className="w-4 h-4" />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Bottom Bar */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              {active && (
                <span>
                  Page {active.page_number}
                  {active.original_size
                    ? ` · ${(active.original_size / 1024 / 1024).toFixed(2)} MB`
                    : ''}
                </span>
              )}
            </div>
            {active && current && (
              <a
                href={current.webp_url || current.original_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Open Full Image</span>
              </a>
            )}
          </div>
        </section>

        {/* Right: Metadata, Page Version History & Audit Log */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200/85 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900 mb-2.5">Document Details</h3>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Document ID</span>
                <span className="font-semibold text-slate-800">
                  DOC-{String(doc.id).padStart(5, '0')}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Department</span>
                <span className="font-medium text-slate-800">{nice(doc.team)}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Bill Date</span>
                <span className="font-medium text-slate-800">{doc.document_date || '—'}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Total Pages</span>
                <span className="font-medium text-slate-800">{doc.page_count}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Uploaded By</span>
                <span className="font-medium text-slate-800">{doc.uploaded_by_name || '—'}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-slate-500">Created On</span>
                <span className="font-medium text-slate-800">
                  {new Date(doc.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {isAccess && (
            <div className="bg-white border border-slate-200/85 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-2.5">
                <History className="w-4 h-4 text-blue-600" />
                <h3>Page Version History</h3>
              </div>

              {selectedHistory.length ? (
                <div className="divide-y divide-slate-100">
                  {selectedHistory.map((v) => (
                    <div key={v.id} className="py-2 flex items-start justify-between gap-2 text-xs">
                      <div className="min-w-0 flex items-start gap-2">
                        {v.image_url ? <a href={v.image_url} target="_blank" rel="noreferrer" aria-label={`Open previous image version ${v.version_number}`}><img loading="lazy" decoding="async" src={v.image_url} alt={`Previous page version ${v.version_number}`} className="w-14 h-16 rounded-md border border-slate-200 object-cover bg-slate-50 shrink-0" /></a> : null}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800">Page {v.page_number || active?.page_number} · Version {v.version_number}</div>
                          <div className="text-slate-500 mt-0.5">
                            Replaced by {v.replaced_by_name || `User #${v.replaced_by}`} · {v.replacement_reason || 'Previous image'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {new Date(v.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-2.5 flex items-center gap-2 text-xs text-slate-500">
                  <Clock3 className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>No previous versions for this page.</span>
                </div>
              )}

              {active && doc.status === 'ACTIVE' && active.can_replace && (
                <button
                  onClick={() => setReplaceOpen(true)}
                  className="tap-feedback mt-3 w-full py-2 px-3 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-50 text-blue-700 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replace Selected Page</span>
                </button>
              )}
            </div>
          )}

          <div className="bg-white border border-slate-200/85 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3>Activity Log</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {audit.slice(0, 6).map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700 capitalize">
                    {a.action.replaceAll('_', ' ').toLowerCase()}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(a.created_at).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Replace Page Modal */}
      {replaceOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end pb-15 sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-lg p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                  Image Version Update
                </span>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                  Replace Page {active?.page_number}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  The current photo stays safely preserved in version history.
                </p>
              </div>
              <button
                onClick={() => setReplaceOpen(false)}
                className="tap-feedback w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Replacement Reason
                </label>
                <textarea
                  rows="3"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why does this page need replacement?"
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Page Photo (Camera or Gallery)
                </label>
                <input
                  id="doc-replace-file"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 pb-safe">
              <button
                onClick={() => setReplaceOpen(false)}
                className="tap-feedback px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                disabled={busy}
                onClick={replace}
                className="tap-feedback px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-50"
              >
                {busy ? 'Uploading…' : 'Upload Replacement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}