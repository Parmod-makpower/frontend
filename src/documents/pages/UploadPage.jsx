import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
  X,
  Check,
  Sparkles,
  FolderOpen,
  Briefcase,
  ShoppingCart,
  Wrench,
  XCircle,
  RotateCcw,
  Layers,
  ShoppingCartIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import { useDocumentDashboard } from '../hooks/useDocuments';
import { preparePage, putToR2 } from '../utils/imageTools';
import { savePendingDraft, loadPendingDraft, clearPendingDraft } from '../utils/pendingDraftCache';
import MobilePageHeader from '../../components/MobilePageHeader';

const teams = [
  { value: 'PURCHASE_FG', label: 'Purchase FG', desc: 'Finished goods purchase bills', icon: ShoppingCart, badgeBg: 'bg-indigo-50 text-indigo-600 ring-indigo-100' },
  { value: 'PURCHASE_STORE', label: 'Purchase Store', desc: 'Store purchase bills', icon: ShoppingCart, badgeBg: 'bg-violet-50 text-violet-600 ring-violet-100' },
  { value: 'RM_SALE', label: 'RM Sale', desc: 'Raw material sales bills', icon: Briefcase, badgeBg: 'bg-cyan-50 text-cyan-700 ring-cyan-100' },
  { value: 'FG_SALE', label: 'FG Sale', desc: 'Finished goods sales bills', icon: Briefcase, badgeBg: 'bg-blue-50 text-blue-600 ring-blue-100' },
  { value: 'REWORK_SALE', label: 'Rework Sale', desc: 'Rework sales bills', icon: Wrench, badgeBg: 'bg-amber-50 text-amber-600 ring-amber-100' },
  { value: 'REWORK', label: 'Rework', desc: 'Repair & alteration slips', icon: Wrench, badgeBg: 'bg-orange-50 text-orange-600 ring-orange-100' },
  { value: 'VENDOR_REJECTION', label: 'Vendor Rejection', desc: 'Vendor rejection records', icon: RotateCcw, badgeBg: 'bg-purple-50 text-purple-600 ring-purple-100' },
  { value: 'CUSTOMER_REJECTION', label: 'Customer Rejection', desc: 'Customer rejection records', icon: XCircle, badgeBg: 'bg-rose-50 text-rose-600 ring-rose-100' },
  { value: 'PRODUCTION', label: 'Production', desc: 'Production records', icon: Layers, badgeBg: 'bg-slate-100 text-slate-600 ring-slate-200' },
  { value: 'RM_STORE', label: 'RM Store', desc: 'Raw material store records', icon: ShoppingCartIcon, badgeBg: 'bg-orange-50 text-orange-600 ring-orange-100'
},
  // { value: 'SALES', label: 'Sales (Legacy)', desc: 'Previously uploaded sales records', icon: Briefcase, badgeBg: 'bg-blue-50 text-blue-600 ring-blue-100' },
];
const documentTypeForTeam = (value) => ({
  PURCHASE_FG: 'PURCHASE', PURCHASE_STORE: 'PURCHASE',
  RM_SALE: 'SALES', FG_SALE: 'SALES', REWORK_SALE: 'SALES',
  VENDOR_REJECTION: 'REJECTION', CUSTOMER_REJECTION: 'REJECTION',
  PRODUCTION: 'OTHER', REWORK: 'REWORK',RM_STORE: 'PURCHASE', SALES: 'SALES',
}[value] || 'SALES');

const today = () => new Date().toISOString().slice(0, 10);

export default function UploadPage() {
  const [team, setTeam] = useState('RM_SALE');
  const [teamMenuOpen, setTeamMenuOpen] = useState(false);
  const { data: capabilities } = useDocumentDashboard();
  const canChooseTeam = !!(capabilities?.is_admin || capabilities?.is_account_member || (capabilities?.upload_teams || []).length > 1);
  const allowedTeams = teams.filter((t) =>
    (capabilities?.upload_teams || []).includes(t.value)
  );

  const [date, setDate] = useState(today());
  const [pages, setPages] = useState([]);
  const pagesRef = useRef([]);
  const [camera, setCamera] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadDocId, setUploadDocId] = useState(null);
  const [previewIdx, setPreviewIdx] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previewTouchRef = useRef(null);
  const dropdownRef = useRef(null);
  const nav = useNavigate();

  // Keep captured, compressed photos on this device across refreshes until upload or manual deletion.
  useEffect(() => {
    let active = true;
    loadPendingDraft().then((draft) => {
      if (!active || !draft?.pages?.length) return;
      const restoredPages = draft.pages.map((item) => ({ ...item, preview: URL.createObjectURL(item.webp) }));
      pagesRef.current = restoredPages;
      setPages(restoredPages);
      setTeam(draft.team || 'RM_SALE');
      setDate(draft.date || today());
      setUploadDocId(draft.uploadDocId || null);
      
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  async function persistDraft(nextPages, nextTeam = team, nextDate = date, nextDocId = uploadDocId) {
    if (!nextPages.length) return clearPendingDraft();
    return savePendingDraft({ team: nextTeam, date: nextDate, uploadDocId: nextDocId,
      pages: nextPages.map(({ id, name, webp, width, height }) => ({ id, name, webp, width, height })) });
  }

  // Close custom dropdown when tapping outside
  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setTeamMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  useEffect(() => () => stopCamera(), []);

  useEffect(() => {
    if (allowedTeams.length && !allowedTeams.some((t) => t.value === team)) {
      setTeam(allowedTeams[0].value);
    }
    if (!canChooseTeam && capabilities?.assigned_teams?.length) {
      setTeam(capabilities.assigned_teams[0]);
    }
  }, [allowedTeams, team, canChooseTeam, capabilities?.assigned_teams]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamera(false);
    setCameraReady(false);
  }

  async function startCamera() {
    try {
      setCameraReady(false);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 2560 },
          height: { ideal: 1920 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      toast.error('Camera permission unavailable. Use "Choose from Gallery" or allow camera access.');
    }
  }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      toast.error('Flash/torch is not supported by this camera. Screen flash will still work while capturing.');
    }
  }

  function previewTouchStart(e) {
    previewTouchRef.current = e.touches?.[0]?.clientX ?? null;
  }

  function previewTouchEnd(e) {
    if (previewTouchRef.current == null) return;
    const delta = (e.changedTouches?.[0]?.clientX ?? previewTouchRef.current) - previewTouchRef.current;
    if (Math.abs(delta) > 45) {
      setPreviewIdx((idx) => idx == null ? idx : Math.max(0, Math.min(pages.length - 1, idx + (delta < 0 ? 1 : -1))));
    }
    previewTouchRef.current = null;
  }

  async function capture() {
    const v = videoRef.current;
    if (!v?.videoWidth || capturing) return;

    setCapturing(true);
    setFlashing(true);
    if (navigator.vibrate) {
      try {
        navigator.vibrate(40);
      } catch {}
    }
    setTimeout(() => setFlashing(false), 300);

    try {
      const c = document.createElement('canvas');
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.96));
      await addFile(new File([blob], `bill-page-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      toast.success(`Page ${pages.length + 1} captured`, { duration: 1200 });
    } finally {
      setCapturing(false);
    }
  }

  async function addFile(file) {
    if (!file) return;
    if (pages.length >= 50) {
      toast.error('A document can contain up to 50 pages.');
      return;
    }
    try {
      const prepared = await preparePage(file);
      const item = { ...prepared, id: crypto.randomUUID(), name: file.name };
      const next = [...pagesRef.current, item];
      if (next.length > 50) { URL.revokeObjectURL(prepared.preview); toast.error('A document can contain up to 50 pages.'); return; }
      await persistDraft(next);
      pagesRef.current = next;
      setPages(next);
    } catch (e) {
      toast.error(e.message);
    }
  }

  // Delete image from UI AND immediately purge/update device cache
  async function remove(i) {
    const target = pages[i];
    if (!target) return;

    if (target.preview) {
      URL.revokeObjectURL(target.preview);
    }

    const updatedPages = pages.filter((_, n) => n !== i);
    pagesRef.current = updatedPages;
    setPages(updatedPages);
    await persistDraft(updatedPages);

    if (previewIdx === i) {
      setPreviewIdx(null);
    } else if (previewIdx !== null && previewIdx > i) {
      setPreviewIdx(previewIdx - 1);
    }

  }

  async function move(i, delta) {
    const a = [...pages]; const j = i + delta;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; pagesRef.current = a; setPages(a); await persistDraft(a);
  }

  async function upload() {
    if (!pages.length) return toast.error('Capture at least one page');
    setBusy(true);
    setProgress(0);
    let documentId = uploadDocId;
    try {
      if (!documentId) {
        const created = await documentsApi.create({
          document_type: documentTypeForTeam(team),
          team,
          document_date: date || null,
          page_count: pages.length,
        });
        documentId = created.id;
        setUploadDocId(documentId);
        await persistDraft(pages, team, date, documentId);
      }
      const existing = await documentsApi.detail(documentId);
      const uploaded = new Set(
        (existing.pages || []).filter((p) => p.is_uploaded).map((p) => p.page_number)
      );

      let completed = uploaded.size;
      setProgress(Math.round((completed / pages.length) * 100));
      const pending = pages
        .map((page, index) => ({ page, pageNumber: index + 1 }))
        .filter(({ pageNumber }) => !uploaded.has(pageNumber));
      let nextIndex = 0;
      const worker = async () => {
        while (nextIndex < pending.length) {
          const current = pending[nextIndex++];
          const session = await documentsApi.uploadUrl(documentId, current.pageNumber);
          await putToR2(session.uploads.webp, current.page.webp);
          await documentsApi.confirm(documentId, session.page_id, {
            keys: { webp: session.uploads.webp.key },
          });
          completed += 1;
          setProgress(Math.round((completed / pages.length) * 100));
        }
      };
      await Promise.all(Array.from({ length: Math.min(4, pending.length) }, () => worker()));

      toast.success('Document uploaded successfully');
      await clearPendingDraft();
      pages.forEach((p) => URL.revokeObjectURL(p.preview));
      pagesRef.current = [];
      setPages([]);
      setUploadDocId(null);
      nav(`/documents/${documentId}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || e.message || 'Upload failed. Please retry.');
      if (documentId) {
        toast('Your captured pages are still available on this screen. Tap Upload to retry.', {
          icon: 'ℹ️',
        });
      }
    } finally {
      setBusy(false);
    }
  }

  const activeTeamObj =
    allowedTeams.find((t) => t.value === team) ||
    teams.find((t) => t.value === team) ||
    teams[0];
  const ActiveTeamIcon = activeTeamObj.icon;

  useEffect(() => {
    if (pages.length) persistDraft(pages, team, date, uploadDocId).catch(() => {});
  }, [team, date]);

  return (
    <div className="space-y-4 pb-24  sm:pb-8">
      <MobilePageHeader title="Camera" />

      {/* FULLSCREEN NATIVE CAMERA OVERLAY */}
      {camera && (
        <div className="fixed inset-0 z-999 bg-black flex flex-col justify-between select-none mb-0">
          <div className="pt-safe px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent z-99">
            <button
              type="button"
              onClick={stopCamera}
              className="tap-feedback w-10 h-10 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-black/65 backdrop-blur-md border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white flex items-center gap-2 tabular-nums">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {pages.length} Page{pages.length === 1 ? '' : 's'} Captured
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTorch}
              className={`tap-feedback w-10 h-10 rounded-full flex items-center justify-center ${torchOn ? 'bg-amber-400 text-black' : 'bg-white/15 text-white'}`}
              title={torchOn ? 'Turn flash off' : 'Turn flash on'}
              aria-label={torchOn ? 'Turn flash off' : 'Turn flash on'}
            >
              <span className="text-lg">⚡</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              disabled={!pages.length}
              className="tap-feedback px-3.5 py-2 rounded-full bg-emerald-500 disabled:bg-white/10 disabled:text-white/40 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Check className="w-4 h-4" />
              <span>Done</span>
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => setCameraReady(true)}
              className="w-full h-full object-contain"
            />

            <div className="pointer-events-none absolute inset-6 sm:inset-12 border border-white/25 rounded-lg flex items-center justify-center">
              <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-white rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-white rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-white rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-white rounded-br-xl" />
              {!cameraReady && (
                <div className="bg-black/75 text-white text-xs font-medium px-4 py-2 rounded-full flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Starting camera…</span>
                </div>
              )}
            </div>

            {flashing && (
              <div className="doc-camera-flash absolute inset-0 bg-white pointer-events-none z-20" />
            )}
          </div>

          <div className="pb-safe px-6 pt-4 pb-6 bg-gradient-to-t from-black via-black/90 to-transparent z-10">
            <div className="max-w-md mx-auto flex items-center justify-between">
              <div className="w-14 h-14 flex items-center justify-center">
                {pages.length > 0 ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="tap-feedback relative w-12 h-12 rounded-lg overflow-hidden border-2 border-white shadow-lg"
                  >
                    <img
                      src={pages[pages.length - 1].preview}
                      alt="Last page"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                      {pages.length}
                    </span>
                  </button>
                ) : (
                  <label className="tap-feedback w-12 h-12 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer">
                    <ImagePlus className="w-5 h-5" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        for (const f of Array.from(e.target.files || [])) await addFile(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>

              <button
                type="button"
                onClick={capture}
                disabled={!cameraReady || capturing}
                aria-label="Capture photo"
                className="tap-feedback relative w-20 h-20 rounded-full p-1.5 border-4 border-white flex items-center justify-center shadow-2xl disabled:opacity-50"
              >
                <div
                  className={`w-full h-full rounded-full transition-all ${
                    capturing ? 'bg-blue-400 scale-90' : 'bg-white active:scale-90'
                  }`}
                />
              </button>

              <label
                title="Pick from Gallery"
                className="tap-feedback w-12 h-12 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <FolderOpen className="w-5 h-5" />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    for (const f of Array.from(e.target.files || [])) await addFile(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX PREVIEW MODAL */}
      {previewIdx !== null && pages[previewIdx] && (
        <div
          onClick={() => setPreviewIdx(null)}
          className="fixed inset-0 z-999 bg-black/95 flex flex-col justify-between p-4 mb-0"
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-semibold tabular-nums">
              Page {previewIdx + 1} of {pages.length}
            </span>
            <button
              type="button"
              onClick={() => setPreviewIdx(null)}
              className="tap-feedback w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center my-3 overflow-hidden touch-pan-y"
            onTouchStart={previewTouchStart}
            onTouchEnd={previewTouchEnd}
          >
            <img
              src={pages[previewIdx].preview}
              alt={`Page ${previewIdx + 1}`}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
          <div className="flex justify-center gap-3 pb-safe">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                remove(previewIdx);
              }}
              className="tap-feedback px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Page</span>
            </button>
          </div>
        </div>
      )}

      {/* Permission Error */}
      {capabilities && !allowedTeams.length && (
        <div className="bg-rose-50/90 border border-rose-200 text-rose-700 rounded-lg p-4 text-xs font-medium">
          You are not assigned to any document team with upload permission. Please contact Admin or
          Account Head.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Scanner & Form Card */}
        <section className="relative lg:col-span-8 bg-white border border-slate-200/85 rounded-lg p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5">
          {/* Step 1: Cute Custom Department Dropdown & Bill Date */}
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                1. Department &amp; Date
              </h2>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200/70 px-2.5 py-0.5 rounded-full shrink-0">
                Step 1 of 2
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Cute Custom Dropdown Selector */}
              <div ref={dropdownRef} className="relative">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Department / Team
                </label>

                {allowedTeams.length > 0 ? (
                  <>
                    <button
                      type="button"
                      disabled={!!uploadDocId || !canChooseTeam}
                      onClick={() => canChooseTeam && setTeamMenuOpen((prev) => !prev)}
                      className={`tap-feedback w-full h-11 px-3 rounded-lg border bg-slate-50/80 hover:bg-white flex items-center justify-between gap-2 text-left transition-all ${
                        teamMenuOpen
                          ? 'border-blue-500 ring-3 ring-blue-500/15 bg-white'
                          : 'border-slate-200/90'
                      } disabled:opacity-60`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg ring-1 flex items-center justify-center shrink-0 ${activeTeamObj.badgeBg}`}
                        >
                          <ActiveTeamIcon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-slate-800 truncate">
                            {activeTeamObj.label}
                          </div>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                          teamMenuOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                      />
                    </button>

                    {teamMenuOpen && canChooseTeam && (
                      <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-slate-200/90 rounded-lg shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] p-1.5 space-y-1">
                        {allowedTeams.map((item) => {
                          const ItemIcon = item.icon;
                          const isSelected = item.value === team;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => {
                                setTeam(item.value);
                                setTeamMenuOpen(false);
                              }}
                              className={`tap-feedback w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors ${
                                isSelected
                                  ? 'bg-blue-50/90 text-blue-900'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-8 h-8 rounded-lg ring-1 flex items-center justify-center shrink-0 ${item.badgeBg}`}
                                >
                                  <ItemIcon className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-slate-900 truncate">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    {item.desc}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <select
                    disabled
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500"
                  >
                    <option>No teams available</option>
                  </select>
                )}
              </div>

              {/* Bill Date Picker */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Bill Date
                </label>
                <input
                  type="date"
                  value={date}
                  disabled={!!uploadDocId}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-200/90 bg-slate-50/80 text-[13px] font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-500/15 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Step 2: Camera & Gallery Capture */}
          <div className="relative">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                2. Capture or Pick Pages
              </h2>
              <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-full shrink-0 tabular-nums">
                {pages.length} / 50
              </span>
            </div>

            {/* Mobile-first Dual Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!!uploadDocId || busy}
                onClick={startCamera}
                className="tap-feedback group rounded-lg bg-linear-to-br from-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white p-3.5 sm:p-4 flex items-center sm:flex-col sm:justify-center gap-3 sm:gap-2 shadow-[0_8px_20px_-8px_rgba(37,99,235,0.5)] disabled:opacity-50 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div className="text-left sm:text-center">
                  <div className="text-[13px] font-semibold">Open Live Camera</div>
                  <div className="text-[11px] text-blue-100 mt-0.5">
                    Snap pages with instant shutter
                  </div>
                </div>
              </button>

              <label className="tap-feedback cursor-pointer rounded-lg border border-dashed border-slate-300 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/35 p-3.5 sm:p-4 flex items-center sm:flex-col sm:justify-center gap-3 sm:gap-2 transition-all">
                <div className="w-10 h-10 rounded-lg bg-white border border-slate-200/85 text-blue-600 flex items-center justify-center shrink-0 shadow-2xs">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <div className="text-left sm:text-center">
                  <div className="text-[13px] font-semibold text-slate-800">
                    Choose from Gallery
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Select photos or device camera
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={busy || !!uploadDocId}
                  className="hidden"
                  onChange={async (e) => {
                    for (const f of Array.from(e.target.files || [])) await addFile(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {/* Captured Pages Gallery Grid */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-800 tabular-nums">
                  Captured Pages ({pages.length})
                </span>
                {pages.length > 1 && (
                  <span className="text-[11px] text-slate-400">
                    Use arrows to reorder
                  </span>
                )}
              </div>

              {pages.length === 0 ? (
                <div className="rounded-lg border border-slate-200/75 bg-slate-50/65 py-8 px-4 flex flex-col items-center justify-center text-center">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200/80 text-slate-400 flex items-center justify-center mb-2">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-700">No pages captured yet</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Tap &ldquo;Open Live Camera&rdquo; above to start scanning your bill
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                  {pages.map((p, i) => (
                    <div
                      key={p.id}
                      className="group relative rounded-lg border border-slate-200/85 bg-slate-900 overflow-hidden flex flex-col shadow-2xs"
                    >
                      <div
                        onClick={() => setPreviewIdx(i)}
                        className="relative aspect-[3/4] cursor-pointer overflow-hidden"
                      >
                        <img
                          src={p.preview}
                          alt={`Page ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/75 to-transparent" />
                        <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md tabular-nums">
                          Page {i + 1}
                        </span>
                        <span className="absolute bottom-2 left-2 text-[10px] font-medium text-white/90 tabular-nums">
                          {(p.webp.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>

                      <div className="bg-white p-1.5 flex items-center justify-between border-t border-slate-100">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={i === 0 || busy || !!uploadDocId}
                            onClick={() => move(i, -1)}
                            title="Move earlier"
                            className="tap-feedback w-7 h-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/75 text-slate-600 flex items-center justify-center disabled:opacity-30"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={i === pages.length - 1 || busy || !!uploadDocId}
                            onClick={() => move(i, 1)}
                            title="Move later"
                            className="tap-feedback w-7 h-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/75 text-slate-600 flex items-center justify-center disabled:opacity-30"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busy || !!uploadDocId}
                          onClick={() => remove(i)}
                          title="Delete page"
                          className="tap-feedback w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop Action Footer */}
          <div className="hidden sm:flex pt-4 border-t border-slate-100 items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={!pages.length || busy || !allowedTeams.length}
              onClick={upload}
              className="tap-feedback px-5 py-2.5 rounded-lg bg-linear-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_12px_-2px_rgba(16,185,129,0.4)] disabled:opacity-50 transition-all tabular-nums"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading {progress}%…</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>
                    {uploadDocId ? 'Continue Upload' : 'Upload'} ({pages.length} Page
                    {pages.length === 1 ? '' : 's'})
                  </span>
                </>
              )}
            </button>
          </div>

          {busy && (
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </section>

        {/* Right Side Info Cards */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="relative overflow-hidden bg-white border border-slate-200/85 rounded-lg p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-linear-to-b from-emerald-500/12 to-transparent opacity-80" />
            <div className="relative flex items-start justify-between gap-2 mb-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50/90 text-emerald-600 ring-1 ring-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-full">
                Guide
              </span>
            </div>
            <h3 className="relative text-sm sm:text-[15px] font-semibold text-slate-900">
              One Bill, One Record
            </h3>
            <p className="relative text-xs text-slate-500 mt-1.5 leading-relaxed">
              All captured pages stay grouped inside a single document record and activate
              automatically once uploaded.
            </p>
            <ul className="relative mt-3.5 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>Up to 50 pages per bill</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Auto-optimized crisp WebP format</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Captured pages are saved on this device automatically</span>
              </li>
            </ul>
          </div>

          <div className="bg-amber-50/85 border border-amber-200/80 rounded-lg p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Pro Scanning Tip</span>
            </div>
            <p className="text-xs text-amber-900/85 mt-1.5 leading-relaxed">
              Place the bill on a flat desk in good lighting. Keep all four corners inside the
              camera frame for sharp text.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Upload Bar (just above bottom nav) */}
      {pages.length > 0 && (
        <div className="sm:hidden fixed inset-x-0 bottom-16 z-30 px-3 pb-2 pointer-events-none">
          <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-lg p-2.5 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] flex items-center justify-between gap-3">
            <div className="pl-1.5 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                {activeTeamObj.label} · {pages.length} Page{pages.length === 1 ? '' : 's'}
              </div>
              <div className="text-[10px] text-slate-500 truncate">{date}</div>
            </div>
            <button
              type="button"
              disabled={!pages.length || busy || !allowedTeams.length}
              onClick={upload}
              className="tap-feedback shrink-0 px-4 py-2.5 rounded-lg bg-linear-to-b from-emerald-500 to-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-[0_4px_12px_-2px_rgba(16,185,129,0.45)] disabled:opacity-50 tabular-nums"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{progress}%</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>{uploadDocId ? 'Continue' : 'Upload'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}