// import React, { useCallback, useEffect, useRef, useState } from "react";
// import { RefreshCw, Upload, Download, Pencil, Trash2 } from "lucide-react";
// import toast from "react-hot-toast";
// import { useAuth } from "../../context/AuthContext";
// import { roleOf, todayISO } from "../components/fgimsUtils";
// import {
//   getFGIMS, refreshFGIMS, rowsOf, errorMessage,
//   uploadLegacyDispatchFile, downloadLegacyDispatchTemplate,
//   exportFGIMSData, updateFGIMSTransaction, deleteFGIMSTransactions,
// } from "../api/fgImsApi";
// import {
//   PageTitle, Panel, Spinner, ErrorState, btnSecondary,
//   inputClass, PageControls,
// } from "../components/FGIMSUI";

// const PAGE_SIZE = 50;
// const dateDaysAgo = (days) => {
//   const d = new Date();
//   d.setDate(d.getDate() - days);
//   const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
//   return local.toISOString().slice(0, 10);
// };

// export default function DispatchHistoryPage() {
//   const { user } = useAuth();
//   const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
//   const crm = roleOf(user) === "CRM";
//   const crmDispatchManager = crm && ["CRM0001", "CRM0004"].includes(String(user?.user_id || "").toUpperCase());
//   const [rows, setRows] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [period, setPeriod] = useState("last_7_days");
//   const [from, setFrom] = useState(dateDaysAgo(6));
//   const [to, setTo] = useState(todayISO());
//   const [page, setPage] = useState(1);
//   const [count, setCount] = useState(0);
//   const [uploading, setUploading] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
//   const [importSummary, setImportSummary] = useState(null);
//   const [selectedIds, setSelectedIds] = useState([]);
//   const [deleting, setDeleting] = useState(false);
//   const [deleteProgress, setDeleteProgress] = useState({ status: "", progress_percent: 0, processed_rows: 0, total_rows: 0, deleted_rows: 0 });
//   const fileRef = useRef(null);

//   const dateParams = period === "today"
//     ? { from_date: todayISO(), to_date: todayISO() }
//     : period === "last_7_days"
//       ? { from_date: dateDaysAgo(6), to_date: todayISO() }
//       : period === "last_30_days"
//         ? { from_date: dateDaysAgo(29), to_date: todayISO() }
//         : { ...(from ? { from_date: from } : {}), ...(to ? { to_date: to } : {}) };

//   const load = useCallback(async (force = false) => {
//     try {
//       setError("");
//       setLoading(true);
//       const result = await (force ? refreshFGIMS : getFGIMS)(
//         "dispatches", { page, page_size: PAGE_SIZE, ...dateParams }
//       );
//       setRows(rowsOf(result));
//       setCount(Number(result?.count || 0));
//     } catch (err) {
//       setError(errorMessage(err));
//     } finally {
//       setLoading(false);
//     }
//   }, [page, period, from, to]);

//   useEffect(() => { load(); }, [load]);

//   const canEditRow = (row) => admin || crmDispatchManager || (
//     crm && (
//       row.kind === "DISPATCH"
//         ? true
//         : Number(row.created_by_id) === Number(user?.id)
//     )
//   );

//   const toggleSelected = (id) => {
//     setSelectedIds((current) => current.includes(id)
//       ? current.filter((value) => value !== id)
//       : [...current, id]
//     );
//   };

//   const runDelete = async (payload, label) => {
//     setDeleting(true);
//     setDeleteProgress({ status: "PENDING", progress_percent: 0, processed_rows: 0, total_rows: 0, deleted_rows: 0 });
//     try {
//       const result = await deleteFGIMSTransactions(payload, (progress) => {
//         setDeleteProgress(progress);
//       });
//       toast.success(`${label}: ${Number(result.deleted_rows || 0).toLocaleString("en-IN")} entries deleted.`);
//       setSelectedIds([]);
//       setPage(1);
//       await load(true);
//     } catch (err) {
//       toast.error(errorMessage(err), { duration: 9000 });
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const deleteSelected = async () => {
//     if (!selectedIds.length || deleting || uploading) return;
//     if (!window.confirm(`Delete ${selectedIds.length} selected FG transaction(s)? This cannot be undone.`)) return;
//     await runDelete({ ids: selectedIds }, "Selected delete complete");
//   };

//   const deleteAll = async () => {
//     if (!admin || deleting || uploading) return;
//     if (!window.confirm("WARNING: Permanently delete ALL FG transactions (Dispatch, IN and OUT)? This does not delete CRM orders, products, users, documents or other app data.")) return;
//     if (!window.confirm("Final confirmation: delete every FG transaction? This action cannot be undone.")) return;
//     await runDelete({ all: true }, "Delete All complete");
//   };

//   const editQty = async (row) => {
//     const next = window.prompt(
//       "Enter the updated quantity. Enter 0 to neutralize this entry:",
//       String(Math.abs(row.signed_quantity))
//     );
//     if (next === null) return;
//     const quantity = Number(next);
//     if (!Number.isInteger(quantity) || quantity < 0) {
//       toast.error("Quantity must be a whole number (0 or higher).");
//       return;
//     }
//     try {
//       await updateFGIMSTransaction(row.id, { quantity });
//       toast.success(quantity === 0 ? "Entry quantity set to 0" : "Transaction updated");
//       await load(true);
//     } catch (err) {
//       toast.error(errorMessage(err));
//     }
//   };

//   const upload = async (event) => {
//     const input = event.currentTarget;
//     const file = input.files?.[0];
//     if (!file) return;
//     setUploading(true);
//     setUploadProgress({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
//     setImportSummary(null);
//     try {
//       const result = await uploadLegacyDispatchFile(file, (progress) => {
//         setUploadProgress(progress);
//       });
//       setImportSummary(result);
//       if (Number(result.skipped || 0) > 0) {
//         const firstError = result.errors?.[0];
//         toast.error(
//           `${result.created || 0} created, ${result.updated || 0} updated, ${result.skipped} skipped${firstError ? ` · Row ${firstError.row}: ${firstError.error}` : ""}`,
//           { duration: 9000 }
//         );
//       } else {
//         toast.success(`Import complete: ${result.created || 0} new, ${result.updated || 0} updated, ${result.unchanged || 0} unchanged`);
//       }
//       setPage(1);
//       await load(true);
//     } catch (err) {
//       toast.error(errorMessage(err), { duration: 9000 });
//     } finally {
//       setUploading(false);
//       setUploadProgress({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
//       input.value = "";
//     }
//   };

//   const downloadTemplate = async () => {
//     try { await downloadLegacyDispatchTemplate(); }
//     catch (err) { toast.error(errorMessage(err)); }
//   };
//   const exportData = async () => {
//     try { await exportFGIMSData(); }
//     catch (err) { toast.error(errorMessage(err)); }
//   };

//   const changePeriod = (value) => {
//     setPeriod(value);
//     setPage(1);
//     if (value === "custom") {
//       setFrom(dateDaysAgo(6));
//       setTo(todayISO());
//     }
//   };

//   return (
//     <div className="space-y-4">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <PageTitle title="Dispatch Register" subtitle="Complete transaction history for Dispatch, IN and OUT." />
//         <div className="flex flex-wrap gap-2">
//           {admin && <>
//             <button className={btnSecondary} onClick={downloadTemplate}><Download size={14} /> Download Template</button>
//             <button className={btnSecondary} onClick={exportData}><Download size={14} /> Export Data</button>
//             <button className="inline-flex items-center gap-1.5 rounded border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50" onClick={deleteAll} disabled={deleting || uploading}><Trash2 size={14}/>{deleting ? "Deleting…" : "Delete All FG Data"}</button>
//             <button className={btnSecondary} disabled={uploading || deleting} onClick={() => fileRef.current?.click()}>
//               <Upload size={14} /> {uploading ? "Importing…" : "Import Excel"}
//             </button>
//             <input ref={fileRef} type="file" accept=".xlsx,.xlsm" hidden onChange={upload} />
//           </>}
//           <button className={btnSecondary} onClick={() => load(true)} disabled={loading}>
//             <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
//           </button>
//         </div>
//       </div>

//       {selectedIds.length > 0 && (
//         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2">
//           <span className="text-xs font-semibold text-rose-800">{selectedIds.length.toLocaleString("en-IN")} entries selected</span>
//           <button className="inline-flex items-center gap-1.5 rounded border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50" onClick={deleteSelected} disabled={deleting || uploading}>
//             <Trash2 size={13}/>{deleting ? "Deleting…" : "Delete Selected"}
//           </button>
//         </div>
//       )}

//       {deleting && (
//         <Panel title="Deleting FG Data" subtitle="Progress is based on records processed by the server, not the browser request.">
//           <div className="mb-2 flex items-center justify-between gap-3 text-xs">
//             <span className="font-semibold text-slate-700">{deleteProgress.status || "Queued"}</span>
//             <span className="font-bold tabular-nums text-rose-700">{Number(deleteProgress.progress_percent || 0)}%</span>
//           </div>
//           <div className="h-2.5 w-full overflow-hidden rounded-full bg-rose-100">
//             <div className="h-full rounded-full bg-rose-600 transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, Number(deleteProgress.progress_percent || 0)))}%` }} />
//           </div>
//           <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
//             <span>Processed: <b>{Number(deleteProgress.processed_rows || 0).toLocaleString("en-IN")}</b> / {Number(deleteProgress.total_rows || 0).toLocaleString("en-IN")}</span>
//             <span>Deleted: <b>{Number(deleteProgress.deleted_rows || 0).toLocaleString("en-IN")}</b></span>
//           </div>
//         </Panel>
//       )}

//       <Panel title="Date Filter">
//         <div className="flex flex-wrap items-end gap-2">
//           <label className="min-w-[170px] text-[11px] font-semibold text-slate-600">
//             Period
//             <select value={period} onChange={(e) => changePeriod(e.target.value)} className={`${inputClass} mt-1`}>
//               <option value="today">Today</option>
//               <option value="last_7_days">Last 7 Days</option>
//               <option value="last_30_days">Last 30 Days</option>
//               <option value="custom">Custom</option>
//             </select>
//           </label>
//           {period === "custom" && <>
//             <label className="text-[11px] font-semibold text-slate-600">From
//               <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={`${inputClass} mt-1`} />
//             </label>
//             <label className="text-[11px] font-semibold text-slate-600">To
//               <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={`${inputClass} mt-1`} />
//             </label>
//           </>}
//         </div>
//       </Panel>

//       {(importSummary || uploading) && (
//         <Panel title="Last Import Summary" subtitle="The import report is limited to the first 100 row-level errors.">
//           {uploading && (
//             <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
//               <div className="mb-2 flex items-center justify-between gap-3 text-xs">
//                 <span className="font-semibold text-slate-700">
//                   {uploadProgress.phase === "upload" ? "Uploading Excel file…" : "Server processing records…"}
//                 </span>
//                 <span className="font-bold tabular-nums text-blue-700">{Number(uploadProgress.percent || 0)}%</span>
//               </div>
//               <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100">
//                 <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, Number(uploadProgress.percent || 0)))}%` }} />
//               </div>
//               {uploadProgress.phase === "processing" && (
//                 <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
//                   <span>Processed: <b className="tabular-nums">{Number(uploadProgress.processedRows || 0).toLocaleString("en-IN")}</b></span>
//                   <span>Total rows: <b className="tabular-nums">{Number(uploadProgress.totalRows || 0).toLocaleString("en-IN")}</b></span>
//                 </div>
//               )}
//               <p className="mt-2 text-[10px] text-slate-500">
//                 Upload progress and database processing progress are shown separately. Keep this page open until the import completes.
//               </p>
//             </div>
//           )}
//           {importSummary && <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
//             <span>Processed: <b>{Number(importSummary.processed || 0).toLocaleString("en-IN")}</b></span>
//             <span>Created: <b className="text-emerald-700">{Number(importSummary.created || 0).toLocaleString("en-IN")}</b></span>
//             <span>Updated: <b className="text-blue-700">{Number(importSummary.updated || 0).toLocaleString("en-IN")}</b></span>
//             <span>Unchanged: <b>{Number(importSummary.unchanged || 0).toLocaleString("en-IN")}</b></span>
//             <span>Skipped: <b className="text-rose-700">{Number(importSummary.skipped || 0).toLocaleString("en-IN")}</b></span>
//           </div>}
//           {!!importSummary?.errors?.length && (
//             <div className="mt-3 max-h-48 overflow-auto rounded border border-rose-100 bg-rose-50/50 p-2 text-[11px]">
//               {importSummary.errors.slice(0, 20).map((item, index) => (
//                 <div key={`${item.row}-${index}`} className="border-b border-rose-100 py-1 last:border-0">
//                   <b>Row {item.row}:</b> {item.error}
//                 </div>
//               ))}
//             </div>
//           )}
//         </Panel>
//       )}

//       {error && <ErrorState error={error} onRetry={() => load(true)} />}
//       {loading ? <Spinner /> : (
//         <Panel>
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[900px] text-xs">
//               <thead>
//                 <tr className="border-b text-left text-slate-500">
//                   <th className="p-2"><input type="checkbox" aria-label="Select deletable rows on this page" checked={rows.filter(canEditRow).length > 0 && rows.filter(canEditRow).every((row) => selectedIds.includes(row.id))} onChange={(event) => setSelectedIds(event.target.checked ? [...new Set([...selectedIds, ...rows.filter(canEditRow).map((row) => row.id)])] : selectedIds.filter((id) => !rows.some((row) => row.id === id)))} /></th>
//                   <th className="p-2">Date</th>
//                   <th className="p-2">Type</th>
//                   <th className="p-2">Product</th>
//                   <th className="p-2 text-right">Qty</th>
//                   <th className="p-2">External ID</th>
//                   <th className="p-2">Party</th>
//                   <th className="p-2">Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {rows.map((row) => (
//                   <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/70">
//                     <td className="p-2"><input type="checkbox" aria-label={`Select transaction ${row.id}`} disabled={!canEditRow(row) || deleting} checked={selectedIds.includes(row.id)} onChange={() => toggleSelected(row.id)} /></td>
//                     <td className="p-2 whitespace-nowrap">{row.transaction_date}</td>
//                     <td className="p-2 font-bold">{row.kind}</td>
//                     <td className="p-2">{row.product_name}</td>
//                     <td className={`p-2 text-right tabular-nums font-semibold ${row.signed_quantity < 0 ? "text-rose-700" : "text-emerald-700"}`}>{row.signed_quantity}</td>
//                     <td className="p-2 font-mono break-all">{row.external_id}</td>
//                     <td className="p-2">{row.party_name || "—"}</td>
//                     <td className="p-2">
//                       {canEditRow(row) ? (
//                         <button title="Edit quantity" className="rounded border p-1.5 hover:bg-slate-50" onClick={() => editQty(row)}>
//                           <Pencil size={13} />
//                         </button>
//                       ) : <span className="text-slate-400">—</span>}
//                     </td>
//                   </tr>
//                 ))}
//                 {!rows.length && <tr><td className="p-5 text-center text-slate-400" colSpan={8}>No transactions found.</td></tr>}
//               </tbody>
//             </table>
//           </div>
//           <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
//         </Panel>
//       )}
//     </div>
//   );
// }


import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw, Upload, Download, Trash2, Search, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { roleOf, todayISO } from "../components/fgimsUtils";
import {
  getFGIMS,
  refreshFGIMS,
  rowsOf,
  errorMessage,
  uploadLegacyDispatchFile,
  downloadLegacyDispatchTemplate,
  exportFGIMSData,
  updateFGIMSTransaction,
  deleteFGIMSTransactions,
} from "../api/fgImsApi";
import {
  Spinner,
  ErrorState,
  PageControls,
} from "../components/FGIMSUI";

const PAGE_SIZE = 50;
const dateDaysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export default function DispatchHistoryPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const crm = roleOf(user) === "CRM";
  const crmDispatchManager =
    crm && ["CRM0001", "CRM0004"].includes(String(user?.user_id || "").toUpperCase());

  const [rows, setRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("last_7_days");
  const [from, setFrom] = useState(dateDaysAgo(6));
  const [to, setTo] = useState(todayISO());
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const [editingQtyId, setEditingQtyId] = useState(null);
  const [editingQtyValue, setEditingQtyValue] = useState("");
  const [savingQtyId, setSavingQtyId] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({
    phase: "upload",
    percent: 0,
    processedRows: 0,
    totalRows: 0,
  });
  const [importSummary, setImportSummary] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState({
    status: "",
    progress_percent: 0,
    processed_rows: 0,
    total_rows: 0,
    deleted_rows: 0,
  });
  const fileRef = useRef(null);

  const dateParams =
    period === "today"
      ? { from_date: todayISO(), to_date: todayISO() }
      : period === "last_7_days"
        ? { from_date: dateDaysAgo(6), to_date: todayISO() }
        : period === "last_30_days"
          ? { from_date: dateDaysAgo(29), to_date: todayISO() }
          : { ...(from ? { from_date: from } : {}), ...(to ? { to_date: to } : {}) };

  const load = useCallback(
    async (force = false) => {
      try {
        setError("");
        setLoading(true);
        const result = await (force ? refreshFGIMS : getFGIMS)("dispatches", {
          page,
          page_size: PAGE_SIZE,
          ...dateParams,
        });
        setRows(rowsOf(result));
        setCount(Number(result?.count || 0));
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [page, period, from, to]
  );

  useEffect(() => {
    load();
  }, [load]);

  const canEditRow = (row) =>
    admin ||
    crmDispatchManager ||
    (crm && (row.kind === "DISPATCH" ? true : Number(row.created_by_id) === Number(user?.id)));

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      [
        row.transaction_date,
        row.kind,
        row.product_name,
        row.signed_quantity,
        row.external_id,
        row.party_name,
      ]
        .filter((val) => val !== null && val !== undefined)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [rows, searchTerm]);

  const toggleSelected = (rowId) => {
    setSelectedIds((current) =>
      current.includes(rowId) ? current.filter((value) => value !== rowId) : [...current, rowId]
    );
  };

  const runDelete = async (payload, label) => {
    setDeleting(true);
    setDeleteProgress({
      status: "PENDING",
      progress_percent: 0,
      processed_rows: 0,
      total_rows: 0,
      deleted_rows: 0,
    });
    try {
      const result = await deleteFGIMSTransactions(payload, (progress) => {
        setDeleteProgress(progress);
      });
      toast.success(
        `${label}: ${Number(result.deleted_rows || 0).toLocaleString("en-IN")} entries deleted.`
      );
      setSelectedIds([]);
      setPage(1);
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err), { duration: 9000 });
    } finally {
      setDeleting(false);
    }
  };

  const deleteSelected = async () => {
    if (!selectedIds.length || deleting || uploading) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected FG transaction(s)? This cannot be undone.`)) {
      return;
    }
    await runDelete({ ids: selectedIds }, "Selected delete complete");
  };

  const deleteAll = async () => {
    if (!admin || deleting || uploading) return;
    if (
      !window.confirm(
        "WARNING: Permanently delete ALL FG transactions (Dispatch, IN and OUT)? This does not delete CRM orders, products, users, documents or other app data."
      )
    ) {
      return;
    }
    if (!window.confirm("Final confirmation: delete every FG transaction? This action cannot be undone.")) {
      return;
    }
    await runDelete({ all: true }, "Delete All complete");
  };

  /* =========================================================
     INLINE QTY EDIT (Click -> Edit -> Enter saves / Esc cancels)
  ========================================================= */

  const beginInlineQtyEdit = (row) => {
    if (!canEditRow(row) || deleting || uploading || savingQtyId !== null) return;
    setEditingQtyId(row.id);
    setEditingQtyValue(String(Math.abs(Number(row.signed_quantity ?? 0))));
  };

  const cancelInlineQtyEdit = () => {
    setEditingQtyId(null);
    setEditingQtyValue("");
  };

  const saveInlineQtyEdit = async (row) => {
    if (editingQtyId !== row.id || savingQtyId !== null) return;

    const raw = String(editingQtyValue ?? "").trim();
    const currentAbs = Math.abs(Number(row.signed_quantity ?? 0));

    setEditingQtyId(null);
    setEditingQtyValue("");

    if (raw === "" || !/^\d+$/.test(raw)) {
      toast.error("Quantity must be a whole number (0 or higher).");
      return;
    }

    const quantity = Number(raw);
    if (!Number.isInteger(quantity) || quantity < 0) {
      toast.error("Quantity must be a whole number (0 or higher).");
      return;
    }

    if (quantity === currentAbs) return;

    try {
      setSavingQtyId(row.id);
      await updateFGIMSTransaction(row.id, { quantity });
      toast.success(quantity === 0 ? "Entry quantity set to 0" : "Transaction updated");
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingQtyId(null);
    }
  };

  const upload = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
    setImportSummary(null);
    try {
      const result = await uploadLegacyDispatchFile(file, (progress) => {
        setUploadProgress(progress);
      });
      setImportSummary(result);
      if (Number(result.skipped || 0) > 0) {
        const firstError = result.errors?.[0];
        toast.error(
          `${result.created || 0} created, ${result.updated || 0} updated, ${result.skipped} skipped${firstError ? ` · Row ${firstError.row}: ${firstError.error}` : ""}`,
          { duration: 9000 }
        );
      } else {
        toast.success(
          `Import complete: ${result.created || 0} new, ${result.updated || 0} updated, ${result.unchanged || 0} unchanged`
        );
      }
      setPage(1);
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err), { duration: 9000 });
    } finally {
      setUploading(false);
      setUploadProgress({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
      input.value = "";
    }
  };

  const downloadTemplate = async () => {
    try {
      await downloadLegacyDispatchTemplate();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const exportData = async () => {
    try {
      await exportFGIMSData();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const changePeriod = (value) => {
    setPeriod(value);
    setPage(1);
    if (value === "custom") {
      setFrom(dateDaysAgo(6));
      setTo(todayISO());
    }
  };

  const editableRows = filteredRows.filter(canEditRow);
  const allEditableSelected =
    editableRows.length > 0 && editableRows.every((row) => selectedIds.includes(row.id));

  return (
    <div className="space-y-3 p-2.5 sm:p-0 pb-20">
      {/* SELECTED DELETE BAR */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-rose-200 bg-rose-50 px-3 py-2">
          <span className="text-xs font-semibold text-rose-800">
            {selectedIds.length.toLocaleString("en-IN")} entries selected
          </span>
          <button
            type="button"
            className="inline-flex h-7 items-center gap-1.5 rounded border border-rose-300 bg-white px-3 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
            onClick={deleteSelected}
            disabled={deleting || uploading}
          >
            <Trash2 size={13} />
            {deleting ? "Deleting…" : "Delete Selected"}
          </button>
        </div>
      )}

      {/* DELETE PROGRESS CARD */}
      {deleting && (
        <div className="overflow-hidden rounded border border-rose-200 bg-white">
          <div className="border-b border-rose-100 bg-rose-50 px-3 py-2">
            <div className="text-xs font-bold text-rose-800">Deleting FG Data</div>
            <div className="text-[10px] text-rose-600">
              Progress is based on records processed by the server, not the browser request.
            </div>
          </div>
          <div className="p-3">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-slate-700">
                {deleteProgress.status || "Queued"}
              </span>
              <span className="font-bold tabular-nums text-rose-700">
                {Number(deleteProgress.progress_percent || 0)}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-rose-100">
              <div
                className="h-full rounded-full bg-rose-600 transition-all duration-300"
                style={{
                  width: `${Math.max(0, Math.min(100, Number(deleteProgress.progress_percent || 0)))}%`,
                }}
              />
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
              <span>
                Processed:{" "}
                <b>{Number(deleteProgress.processed_rows || 0).toLocaleString("en-IN")}</b> /{" "}
                {Number(deleteProgress.total_rows || 0).toLocaleString("en-IN")}
              </span>
              <span>
                Deleted: <b>{Number(deleteProgress.deleted_rows || 0).toLocaleString("en-IN")}</b>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT PROGRESS / SUMMARY CARD */}
      {(importSummary || uploading) && (
        <div className="overflow-hidden rounded border border-slate-300 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
            <div className="text-xs font-bold text-slate-800">Last Import Summary</div>
            <div className="text-[10px] text-slate-500">
              The import report is limited to the first 100 row-level errors.
            </div>
          </div>
          <div className="p-3">
            {uploading && (
              <div className="mb-3 rounded border border-blue-200 bg-blue-50/60 p-3">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-slate-700">
                    {uploadProgress.phase === "upload"
                      ? "Uploading Excel file…"
                      : "Server processing records…"}
                  </span>
                  <span className="font-bold tabular-nums text-blue-700">
                    {Number(uploadProgress.percent || 0)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${Math.max(0, Math.min(100, Number(uploadProgress.percent || 0)))}%`,
                    }}
                  />
                </div>
                {uploadProgress.phase === "processing" && (
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
                    <span>
                      Processed:{" "}
                      <b className="tabular-nums">
                        {Number(uploadProgress.processedRows || 0).toLocaleString("en-IN")}
                      </b>
                    </span>
                    <span>
                      Total rows:{" "}
                      <b className="tabular-nums">
                        {Number(uploadProgress.totalRows || 0).toLocaleString("en-IN")}
                      </b>
                    </span>
                  </div>
                )}
                <p className="mt-2 text-[10px] text-slate-500">
                  Upload progress and database processing progress are shown separately. Keep this page open until the import completes.
                </p>
              </div>
            )}

            {importSummary && (
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                <span>
                  Processed: <b>{Number(importSummary.processed || 0).toLocaleString("en-IN")}</b>
                </span>
                <span>
                  Created:{" "}
                  <b className="text-emerald-700">
                    {Number(importSummary.created || 0).toLocaleString("en-IN")}
                  </b>
                </span>
                <span>
                  Updated:{" "}
                  <b className="text-blue-700">
                    {Number(importSummary.updated || 0).toLocaleString("en-IN")}
                  </b>
                </span>
                <span>
                  Unchanged: <b>{Number(importSummary.unchanged || 0).toLocaleString("en-IN")}</b>
                </span>
                <span>
                  Skipped:{" "}
                  <b className="text-rose-700">
                    {Number(importSummary.skipped || 0).toLocaleString("en-IN")}
                  </b>
                </span>
              </div>
            )}

            {!!importSummary?.errors?.length && (
              <div className="mt-3 max-h-48 overflow-auto rounded border border-rose-200 bg-rose-50/50 p-2 text-[11px]">
                {importSummary.errors.slice(0, 20).map((item, index) => (
                  <div
                    key={`${item.row}-${index}`}
                    className="border-b border-rose-100 py-1 last:border-0"
                  >
                    <b>Row {item.row}:</b> {item.error}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {error && <ErrorState error={error} onRetry={() => load(true)} />}

      {/* MAIN REGISTER CARD */}
      <div className="overflow-hidden rounded border border-slate-300 bg-white">
        {/* ALIGNED HEADER TOOLBAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5">
          {/* Left Meta */}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold text-slate-800">
              Dispatch Register
            </span>
            <span className="hidden h-4 w-px bg-slate-300 sm:block" />
            <span className="hidden text-[11px] text-slate-500 md:inline">
              Dispatch, IN and OUT history
            </span>
            <span className="inline-flex h-6 items-center rounded border border-slate-300 bg-white px-2 text-[10px] font-bold text-slate-700 tabular-nums">
              {Number(count || 0).toLocaleString("en-IN")} records
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {admin && (
              <>
                <button
                  type="button"
                  onClick={downloadTemplate}
                  className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  <Download size={11} />
                  Template
                </button>
                <button
                  type="button"
                  onClick={exportData}
                  className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  <Download size={11} />
                  Export
                </button>
                <button
                  type="button"
                  disabled={uploading || deleting}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                >
                  <Upload size={11} />
                  {uploading ? "Importing…" : "Import Excel"}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xlsm"
                  hidden
                  onChange={upload}
                />
                <button
                  type="button"
                  onClick={deleteAll}
                  disabled={deleting || uploading}
                  className="inline-flex h-7 items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 size={11} />
                  {deleting ? "Deleting…" : "Delete All"}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => load(true)}
              disabled={loading}
              aria-label="Refresh dispatch register"
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* FILTER + FRONTEND SEARCH STRIP */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Period
            </span>
            <select
              value={period}
              onChange={(e) => changePeriod(e.target.value)}
              className="h-7 rounded border border-slate-300 bg-white px-2 text-[11px] font-semibold text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="today">Today</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="custom">Custom</option>
            </select>

            {period === "custom" && (
              <>
                <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  From
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => {
                      setFrom(e.target.value);
                      setPage(1);
                    }}
                    className="h-7 rounded border border-slate-300 bg-white px-2 text-[11px] text-slate-800 outline-none focus:border-blue-500"
                  />
                </label>
                <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  To
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => {
                      setTo(e.target.value);
                      setPage(1);
                    }}
                    className="h-7 rounded border border-slate-300 bg-white px-2 text-[11px] text-slate-800 outline-none focus:border-blue-500"
                  />
                </label>
              </>
            )}
          </div>

          {/* Frontend Keyword Search */}
          <div className="flex h-7 w-full items-center gap-1.5 rounded border border-slate-300 bg-slate-50 px-2 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 sm:w-64">
            <Search size={12} className="shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search product, party, ID, type..."
              className="w-full bg-transparent text-[11px] text-slate-800 outline-none placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* TABLE SCROLL AREA */}
        {loading ? (
          <div className="p-6">
            <Spinner />
          </div>
        ) : (
          <div className="max-h-[66vh] overflow-auto">
            <table className="w-full min-w-[920px] border-collapse text-xs">
              <thead className="sticky top-0 z-20 bg-slate-100 text-[10px] uppercase tracking-wide text-slate-600 shadow-sm">
                <tr className="text-center">
                  <th className="sticky left-0 z-30 w-10 border border-slate-300 bg-slate-100 px-2 py-2">
                    <input
                      type="checkbox"
                      aria-label="Select deletable rows on this page"
                      checked={allEditableSelected}
                      onChange={(event) =>
                        setSelectedIds(
                          event.target.checked
                            ? [...new Set([...selectedIds, ...editableRows.map((row) => row.id)])]
                            : selectedIds.filter(
                                (rowId) => !filteredRows.some((row) => row.id === rowId)
                              )
                        )
                      }
                    />
                  </th>
                  <th className="w-12 border border-slate-300 px-2 py-2">S.No</th>
                  <th className="w-28 border border-slate-300 px-2.5 py-2">Date</th>
                  <th className="w-24 border border-slate-300 px-2.5 py-2">Type</th>
                  <th className="min-w-[200px] border border-slate-300 px-3 py-2">Product</th>
                  <th className="w-28 border border-slate-300 bg-amber-50 px-2.5 py-2 text-amber-900">
                    Qty
                  </th>
                  <th className="border border-slate-300 px-3 py-2">External ID</th>
                  <th className="border border-slate-300 px-3 py-2">Party</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, idx) => {
                  const editable = canEditRow(row);
                  const isEditing = editingQtyId === row.id;
                  const isSaving = savingQtyId === row.id;
                  const signedQty = Number(row.signed_quantity ?? 0);

                  return (
                    <tr
                      key={row.id}
                      className="text-center transition-colors hover:bg-blue-50/40"
                    >
                      <td className="sticky left-0 z-10 border border-slate-300 bg-slate-50 px-2 py-1">
                        <input
                          type="checkbox"
                          aria-label={`Select transaction ${row.id}`}
                          disabled={!editable || deleting}
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleSelected(row.id)}
                        />
                      </td>
                      <td className="border border-slate-300 bg-slate-50 px-2 py-1 font-semibold text-slate-600 tabular-nums">
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 whitespace-nowrap text-slate-700">
                        {row.transaction_date}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 font-bold text-slate-800">
                        {row.kind}
                      </td>
                      <td className="border border-slate-300 px-3 py-1 font-medium text-slate-800">
                        {row.product_name}
                      </td>
                      <td
                        className={`border border-slate-300 px-2 py-0.5 font-semibold tabular-nums ${
                          editable && !deleting && !uploading
                            ? "cursor-pointer bg-amber-50 hover:bg-amber-100"
                            : "bg-amber-50/70"
                        } ${signedQty < 0 ? "text-rose-700" : "text-emerald-700"}`}
                        onClick={() => editable && beginInlineQtyEdit(row)}
                        title={
                          editable
                            ? "Click to edit quantity · Enter saves · Esc cancels · 0 neutralizes"
                            : "Read-only"
                        }
                      >
                        {isEditing ? (
                          <input
                            autoFocus
                            type="number"
                            min="0"
                            step="1"
                            value={editingQtyValue}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              setEditingQtyValue(e.target.value.replace(/[^\d]/g, ""))
                            }
                            onBlur={() => saveInlineQtyEdit(row)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                e.currentTarget.blur();
                              }
                              if (e.key === "Escape") {
                                e.preventDefault();
                                cancelInlineQtyEdit();
                              }
                            }}
                            className="h-7 w-20 rounded border border-blue-500 bg-white px-2 text-center text-xs font-bold text-slate-900 outline-none ring-2 ring-blue-100"
                          />
                        ) : (
                          <span className="inline-block min-w-[44px] rounded px-2 py-1">
                            {isSaving ? "Saving…" : signedQty}
                          </span>
                        )}
                      </td>
                      <td className="border border-slate-300 px-3 py-1 font-mono text-[11px] text-slate-600 break-all">
                        {row.external_id}
                      </td>
                      <td className="border border-slate-300 px-3 py-1 text-slate-700">
                        {row.party_name || "—"}
                      </td>
                    </tr>
                  );
                })}

                {!filteredRows.length && (
                  <tr>
                    <td
                      className="border border-slate-300 p-6 text-center text-slate-400"
                      colSpan={8}
                    >
                      {searchTerm.trim()
                        ? `No transactions matching "${searchTerm.trim()}".`
                        : "No transactions found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* SINGLE COMPACT FOOTER + PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Tip: Click Qty cell to edit · Enter saves · Esc cancels · 0 neutralizes
            </span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {searchTerm.trim()
                ? `Matched ${filteredRows.length} of ${rows.length} (Total ${Number(count || 0).toLocaleString("en-IN")})`
                : `Showing ${rows.length} of ${Number(count || 0).toLocaleString("en-IN")}`}
            </span>
          </div>

          <div className="[&>div]:!mt-0 [&>div]:!pt-0 [&>div]:!border-0">
            <PageControls
              page={page}
              setPage={setPage}
              count={count}
              pageSize={PAGE_SIZE}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}