import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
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
  RotateCcw,
  FileStack,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import { useDocumentDashboard } from '../hooks/useDocuments';
import { preparePage, putToR2 } from '../utils/imageTools';
import { getDrafts, saveDraft, removeDraft } from '../utils/drafts';
import MobilePageHeader from '../../components/MobilePageHeader';

const teams = [
  ['SALES', 'Sales'],
  ['PURCHASE', 'Purchase'],
  ['REWORK', 'Rework'],
  ['REJECTION', 'Rejection'],
  ['RETURN', 'Return'],
  ['OTHER', 'Other'],
];

const today = () => new Date().toISOString().slice(0, 10);

export default function UploadPage() {
  const [team, setTeam] = useState('SALES');
  const { data: capabilities } = useDocumentDashboard();
  const allowedTeams = teams.filter(([value]) => (capabilities?.upload_teams || []).includes(value));

  const [date, setDate] = useState(today());
  const [pages, setPages] = useState([]);
  const [camera, setCamera] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadDocId, setUploadDocId] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [localDraftId, setLocalDraftId] = useState(null);
  const [previewIdx, setPreviewIdx] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    getDrafts().then(setDrafts).catch(() => {});
    return stopCamera;
  }, []);

  useEffect(() => {
    if (allowedTeams.length && !allowedTeams.some(([value]) => value === team)) {
      setTeam(allowedTeams[0][0]);
    }
  }, [allowedTeams, team]);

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
      toast.success(`Page ${pages.length + 1} captured`, { duration: 1300 });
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
      setPages((old) => {
        if (old.length >= 50) {
          URL.revokeObjectURL(prepared.preview);
          toast.error('A document can contain up to 50 pages.');
          return old;
        }
        return [...old, { ...prepared, id: crypto.randomUUID(), name: file.name }];
      });
    } catch (e) {
      toast.error(e.message);
    }
  }

  function remove(i) {
    setPages((old) => {
      URL.revokeObjectURL(old[i].preview);
      return old.filter((_, n) => n !== i);
    });
    if (previewIdx === i) setPreviewIdx(null);
  }

  function move(i, delta) {
    setPages((old) => {
      const a = [...old];
      const j = i + delta;
      if (j < 0 || j >= a.length) return a;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });
  }

  async function persistDraft() {
    if (!pages.length) return;
    const id = crypto.randomUUID();
    const draft = {
      id,
      team,
      date,
      createdAt: Date.now(),
      pages: pages.map(({ id: pid, name, webp }) => ({ id: pid, name, webp })),
    };
    try {
      await saveDraft(draft);
      setLocalDraftId(id);
      setDrafts(await getDrafts());
      toast.success('Draft saved offline on this device');
    } catch {
      toast.error('Unable to save local draft. Device storage may be full.');
    }
  }

  async function restoreDraft(d) {
    pages.forEach((p) => URL.revokeObjectURL(p.preview));
    setLocalDraftId(d.id);
    setTeam(d.team);
    setDate(d.date);
    const restored = d.pages.map((p) => ({
      id: p.id,
      name: p.name,
      webp: p.webp,
      preview: URL.createObjectURL(p.webp),
    }));
    setPages(restored);
    toast.success('Draft restored');
  }

  async function upload() {
    if (!pages.length) return toast.error('Capture at least one page');
    setBusy(true);
    setProgress(0);
    let documentId = uploadDocId;
    try {
      if (!documentId) {
        const created = await documentsApi.create({
          document_type: team,
          team,
          document_date: date || null,
          page_count: pages.length,
        });
        documentId = created.id;
        setUploadDocId(documentId);
      }
      const existing = await documentsApi.detail(documentId);
      const uploaded = new Set((existing.pages || []).filter((p) => p.is_uploaded).map((p) => p.page_number));

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        if (uploaded.has(i + 1)) {
          setProgress(Math.round(((i + 1) / pages.length) * 100));
          continue;
        }
        const session = await documentsApi.uploadUrl(documentId, i + 1);
        await putToR2(session.uploads.webp, page.webp);
        setProgress(Math.round(((i + 1) / pages.length) * 100));
        const keys = { webp: session.uploads.webp.key };
        await documentsApi.confirm(documentId, session.page_id, {
          upload_session_id: session.upload_session_id,
          keys,
        });
      }

      toast.success('Document uploaded successfully');
      if (localDraftId) {
        await removeDraft(localDraftId).catch(() => {});
        setDrafts(await getDrafts().catch(() => []));
      }
      setLocalDraftId(null);
      pages.forEach((p) => URL.revokeObjectURL(p.preview));
      setPages([]);
      setUploadDocId(null);
      nav(`/documents/${documentId}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || e.message || 'Upload failed. Please retry.');
      if (documentId) {
        toast('Your progress is saved. Tap Continue Upload to retry.', { icon: 'ℹ️' });
      }
    } finally {
      setBusy(false);
    }
  }

  const totalSizeMb = (
    pages.reduce((acc, p) => acc + (p.webp?.size || 0), 0) /
    1024 /
    1024
  ).toFixed(2);

  return (
    <div className="space-y-5 pb-6">
      {/* FULLSCREEN NATIVE CAMERA OVERLAY */}
       <MobilePageHeader title = "Camera"/>
      {camera && (
        <div className="fixed inset-0 z-999 bg-black flex flex-col justify-between select-none">
          {/* Camera Top Bar */}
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
              onClick={stopCamera}
              disabled={!pages.length}
              className="tap-feedback px-3.5 py-2 rounded-full bg-emerald-500 disabled:bg-white/10 disabled:text-white/40 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Check className="w-4 h-4" />
              <span>Done</span>
            </button>
          </div>

          {/* Live Camera Video Feed + Framing Guide */}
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

            {flashing && <div className="doc-camera-flash absolute inset-0 bg-white pointer-events-none z-20" />}
          </div>

          {/* Bottom Camera Controls */}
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
            <p className="text-center text-[11px] text-white/75 mt-3">
              Tap shutter to snap · Tap Done when all pages are captured
            </p>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Preview Modal for Captured Page */}
      {previewIdx !== null && pages[previewIdx] && (
        <div
          onClick={() => setPreviewIdx(null)}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4"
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
          <div className="flex-1 flex items-center justify-center my-3 overflow-hidden">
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

      {/* Matching Top Action Strip */}
      <div className="flex items-center justify-between gap-3 bg-white/90 backdrop-blur-xs border border-slate-200/85 rounded-lg px-3.5 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <FileStack className="w-4 h-4" />
          </div>
          <div className="truncate">
            <span className="text-xs sm:text-sm font-semibold text-slate-900">
              Scan &amp; Upload Bill
            </span>
            <span className="hidden sm:inline text-xs text-slate-400 ml-2 tabular-nums">
              {pages.length} page{pages.length === 1 ? '' : 's'} · {totalSizeMb} MB WebP
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => nav('/documents/list')}
          className="tap-feedback px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 transition-colors shrink-0"
        >
          Cancel
        </button>
      </div>

      {/* Offline Draft Resume Banner */}
      {drafts.length > 0 && (
        <div className="bg-amber-50/90 border border-amber-200/85 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div>
            <div className="text-xs font-semibold text-amber-950">
              Saved offline draft{drafts.length > 1 ? 's' : ''} on this device
            </div>
            <div className="text-[11px] text-amber-800/80 mt-0.5">
              Tap to restore your previously captured bill pages
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {drafts.map((d) => (
              <button
                type="button"
                key={d.id}
                onClick={() => restoreDraft(d)}
                className="tap-feedback inline-flex items-center gap-1.5 bg-white border border-amber-300/90 text-amber-900 hover:bg-amber-50 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors tabular-nums"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  Resume ({d.pages.length}p · {new Date(d.createdAt).toLocaleDateString('en-IN')})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Permission Error */}
      {capabilities && !allowedTeams.length && (
        <div className="bg-rose-50/90 border border-rose-200 text-rose-700 rounded-lg p-4 text-xs font-medium">
          You are not assigned to any document team with upload permission. Please contact Admin or Account Head.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Scanner & Form Card */}
        <section className="relative overflow-hidden lg:col-span-8 bg-white border border-slate-200/85 rounded-lg p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-linear-to-b from-blue-600/10 to-transparent opacity-80" />

          {/* Step 1: Department & Date */}
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                  1. Select Department &amp; Date
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose target department and bill date before scanning
                </p>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200/70 px-2.5 py-1 rounded-full shrink-0">
                Step 1 of 2
              </span>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Department / Team
                </label>
                {allowedTeams.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {allowedTeams.map(([v, l]) => (
                      <button
                        type="button"
                        key={v}
                        disabled={!!uploadDocId}
                        onClick={() => setTeam(v)}
                        className={`tap-feedback py-2 px-2 rounded-lg text-xs font-semibold border text-center transition-all ${
                          team === v
                            ? 'bg-linear-to-b from-blue-500 to-blue-600 text-white border-blue-600 shadow-[0_3px_10px_-2px_rgba(37,99,235,0.4)]'
                            : 'bg-slate-50/75 text-slate-700 border-slate-200/85 hover:bg-slate-100'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                ) : (
                  <select
                    disabled
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500"
                  >
                    <option>No teams available</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Bill Date
                </label>
                <input
                  type="date"
                  value={date}
                  disabled={!!uploadDocId}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full sm:w-64 h-10 px-3 rounded-lg border border-slate-200/90 bg-slate-50/75 text-xs sm:text-[13px] font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Step 2: Camera & Gallery Capture */}
          <div className="relative">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900">
                  2. Capture or Pick Pages
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Snap photos with rear camera or select multiple images from gallery
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/70 px-2.5 py-1 rounded-full shrink-0 tabular-nums">
                {pages.length} / 50
              </span>
            </div>

            {/* Dual Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!!uploadDocId || busy}
                onClick={startCamera}
                className="tap-feedback group rounded-lg bg-linear-to-br from-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white p-4 flex items-center sm:flex-col sm:justify-center gap-3 sm:gap-2 shadow-[0_8px_20px_-8px_rgba(37,99,235,0.5)] disabled:opacity-50 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div className="text-left sm:text-center">
                  <div className="text-[13px] font-semibold">Open Live Camera</div>
                  <div className="text-[11px] text-blue-100 mt-0.5">
                    Snap pages with instant shutter
                  </div>
                </div>
              </button>

              <label className="tap-feedback cursor-pointer rounded-lg border border-dashed border-slate-300 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/35 p-4 flex items-center sm:flex-col sm:justify-center gap-3 sm:gap-2 transition-all">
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
                    Use arrows to reorder pages
                  </span>
                )}
              </div>

              {pages.length === 0 ? (
                <div className="rounded-lg border border-slate-200/75 bg-slate-50/65 py-9 px-4 flex flex-col items-center justify-center text-center">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200/80 text-slate-400 flex items-center justify-center mb-2.5">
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

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={!pages.length || busy}
              onClick={persistDraft}
              className="tap-feedback px-4 py-2.5 rounded-lg border border-slate-200/90 bg-slate-50/75 hover:bg-slate-100 text-xs font-semibold text-slate-700 disabled:opacity-40 transition-colors"
            >
              Save Offline Draft
            </button>
            <button
              type="button"
              disabled={!pages.length || busy || !allowedTeams.length}
              onClick={upload}
              className="tap-feedback px-5 py-2.5 rounded-lg bg-linear-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_4px_12px_-2px_rgba(16,185,129,0.4)] disabled:opacity-50 transition-all tabular-nums"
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
              All captured pages stay grouped inside a single document record and activate automatically once uploaded.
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
                <span>Offline draft backup supported</span>
              </li>
            </ul>
          </div>

          <div className="bg-amber-50/85 border border-amber-200/80 rounded-lg p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Pro Scanning Tip</span>
            </div>
            <p className="text-xs text-amber-900/85 mt-1.5 leading-relaxed">
              Place the bill on a flat desk in good lighting. Keep all four corners inside the camera frame for sharp text.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}