import React, { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Upload, Download, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { roleOf, todayISO } from "../components/fgimsUtils";
import {
  getFGIMS, refreshFGIMS, rowsOf, errorMessage,
  uploadLegacyDispatchFile, downloadLegacyDispatchTemplate,
  exportFGIMSData, updateFGIMSTransaction, deleteFGIMSTransactions,
} from "../api/fgImsApi";
import {
  PageTitle, Panel, Spinner, ErrorState, btnSecondary,
  inputClass, PageControls,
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
  const crmDispatchManager = crm && ["CRM0001", "CRM0004"].includes(String(user?.user_id || "").toUpperCase());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("last_7_days");
  const [from, setFrom] = useState(dateDaysAgo(6));
  const [to, setTo] = useState(todayISO());
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ phase: "upload", percent: 0, processedRows: 0, totalRows: 0 });
  const [importSummary, setImportSummary] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState({ status: "", progress_percent: 0, processed_rows: 0, total_rows: 0, deleted_rows: 0 });
  const fileRef = useRef(null);

  const dateParams = period === "today"
    ? { from_date: todayISO(), to_date: todayISO() }
    : period === "last_7_days"
      ? { from_date: dateDaysAgo(6), to_date: todayISO() }
      : period === "last_30_days"
        ? { from_date: dateDaysAgo(29), to_date: todayISO() }
        : { ...(from ? { from_date: from } : {}), ...(to ? { to_date: to } : {}) };

  const load = useCallback(async (force = false) => {
    try {
      setError("");
      setLoading(true);
      const result = await (force ? refreshFGIMS : getFGIMS)(
        "dispatches", { page, page_size: PAGE_SIZE, ...dateParams }
      );
      setRows(rowsOf(result));
      setCount(Number(result?.count || 0));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, period, from, to]);

  useEffect(() => { load(); }, [load]);

  const canEditRow = (row) => admin || crmDispatchManager || (
    crm && (
      row.kind === "DISPATCH"
        ? true
        : Number(row.created_by_id) === Number(user?.id)
    )
  );

  const toggleSelected = (id) => {
    setSelectedIds((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id]
    );
  };

  const runDelete = async (payload, label) => {
    setDeleting(true);
    setDeleteProgress({ status: "PENDING", progress_percent: 0, processed_rows: 0, total_rows: 0, deleted_rows: 0 });
    try {
      const result = await deleteFGIMSTransactions(payload, (progress) => {
        setDeleteProgress(progress);
      });
      toast.success(`${label}: ${Number(result.deleted_rows || 0).toLocaleString("en-IN")} entries deleted.`);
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
    if (!window.confirm(`Delete ${selectedIds.length} selected FG transaction(s)? This cannot be undone.`)) return;
    await runDelete({ ids: selectedIds }, "Selected delete complete");
  };

  const deleteAll = async () => {
    if (!admin || deleting || uploading) return;
    if (!window.confirm("WARNING: Permanently delete ALL FG transactions (Dispatch, IN and OUT)? This does not delete CRM orders, products, users, documents or other app data.")) return;
    if (!window.confirm("Final confirmation: delete every FG transaction? This action cannot be undone.")) return;
    await runDelete({ all: true }, "Delete All complete");
  };

  const editQty = async (row) => {
    const next = window.prompt(
      "Enter the updated quantity. Enter 0 to neutralize this entry:",
      String(Math.abs(row.signed_quantity))
    );
    if (next === null) return;
    const quantity = Number(next);
    if (!Number.isInteger(quantity) || quantity < 0) {
      toast.error("Quantity must be a whole number (0 or higher).");
      return;
    }
    try {
      await updateFGIMSTransaction(row.id, { quantity });
      toast.success(quantity === 0 ? "Entry quantity set to 0" : "Transaction updated");
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err));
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
        toast.success(`Import complete: ${result.created || 0} new, ${result.updated || 0} updated, ${result.unchanged || 0} unchanged`);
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
    try { await downloadLegacyDispatchTemplate(); }
    catch (err) { toast.error(errorMessage(err)); }
  };
  const exportData = async () => {
    try { await exportFGIMSData(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  const changePeriod = (value) => {
    setPeriod(value);
    setPage(1);
    if (value === "custom") {
      setFrom(dateDaysAgo(6));
      setTo(todayISO());
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle title="Dispatch Register" subtitle="Complete transaction history for Dispatch, IN and OUT." />
        <div className="flex flex-wrap gap-2">
          {admin && <>
            <button className={btnSecondary} onClick={downloadTemplate}><Download size={14} /> Download Template</button>
            <button className={btnSecondary} onClick={exportData}><Download size={14} /> Export Data</button>
            <button className="inline-flex items-center gap-1.5 rounded border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50" onClick={deleteAll} disabled={deleting || uploading}><Trash2 size={14}/>{deleting ? "Deleting…" : "Delete All FG Data"}</button>
            <button className={btnSecondary} disabled={uploading || deleting} onClick={() => fileRef.current?.click()}>
              <Upload size={14} /> {uploading ? "Importing…" : "Import Excel"}
            </button>
            <input ref={fileRef} type="file" accept=".xlsx,.xlsm" hidden onChange={upload} />
          </>}
          <button className={btnSecondary} onClick={() => load(true)} disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2">
          <span className="text-xs font-semibold text-rose-800">{selectedIds.length.toLocaleString("en-IN")} entries selected</span>
          <button className="inline-flex items-center gap-1.5 rounded border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50" onClick={deleteSelected} disabled={deleting || uploading}>
            <Trash2 size={13}/>{deleting ? "Deleting…" : "Delete Selected"}
          </button>
        </div>
      )}

      {deleting && (
        <Panel title="Deleting FG Data" subtitle="Progress is based on records processed by the server, not the browser request.">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">{deleteProgress.status || "Queued"}</span>
            <span className="font-bold tabular-nums text-rose-700">{Number(deleteProgress.progress_percent || 0)}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-rose-100">
            <div className="h-full rounded-full bg-rose-600 transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, Number(deleteProgress.progress_percent || 0)))}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
            <span>Processed: <b>{Number(deleteProgress.processed_rows || 0).toLocaleString("en-IN")}</b> / {Number(deleteProgress.total_rows || 0).toLocaleString("en-IN")}</span>
            <span>Deleted: <b>{Number(deleteProgress.deleted_rows || 0).toLocaleString("en-IN")}</b></span>
          </div>
        </Panel>
      )}

      <Panel title="Date Filter">
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-[170px] text-[11px] font-semibold text-slate-600">
            Period
            <select value={period} onChange={(e) => changePeriod(e.target.value)} className={`${inputClass} mt-1`}>
              <option value="today">Today</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="custom">Custom</option>
            </select>
          </label>
          {period === "custom" && <>
            <label className="text-[11px] font-semibold text-slate-600">From
              <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={`${inputClass} mt-1`} />
            </label>
            <label className="text-[11px] font-semibold text-slate-600">To
              <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={`${inputClass} mt-1`} />
            </label>
          </>}
        </div>
      </Panel>

      {(importSummary || uploading) && (
        <Panel title="Last Import Summary" subtitle="The import report is limited to the first 100 row-level errors.">
          {uploading && (
            <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
              <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-slate-700">
                  {uploadProgress.phase === "upload" ? "Uploading Excel file…" : "Server processing records…"}
                </span>
                <span className="font-bold tabular-nums text-blue-700">{Number(uploadProgress.percent || 0)}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100">
                <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, Number(uploadProgress.percent || 0)))}%` }} />
              </div>
              {uploadProgress.phase === "processing" && (
                <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
                  <span>Processed: <b className="tabular-nums">{Number(uploadProgress.processedRows || 0).toLocaleString("en-IN")}</b></span>
                  <span>Total rows: <b className="tabular-nums">{Number(uploadProgress.totalRows || 0).toLocaleString("en-IN")}</b></span>
                </div>
              )}
              <p className="mt-2 text-[10px] text-slate-500">
                Upload progress and database processing progress are shown separately. Keep this page open until the import completes.
              </p>
            </div>
          )}
          {importSummary && <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
            <span>Processed: <b>{Number(importSummary.processed || 0).toLocaleString("en-IN")}</b></span>
            <span>Created: <b className="text-emerald-700">{Number(importSummary.created || 0).toLocaleString("en-IN")}</b></span>
            <span>Updated: <b className="text-blue-700">{Number(importSummary.updated || 0).toLocaleString("en-IN")}</b></span>
            <span>Unchanged: <b>{Number(importSummary.unchanged || 0).toLocaleString("en-IN")}</b></span>
            <span>Skipped: <b className="text-rose-700">{Number(importSummary.skipped || 0).toLocaleString("en-IN")}</b></span>
          </div>}
          {!!importSummary?.errors?.length && (
            <div className="mt-3 max-h-48 overflow-auto rounded border border-rose-100 bg-rose-50/50 p-2 text-[11px]">
              {importSummary.errors.slice(0, 20).map((item, index) => (
                <div key={`${item.row}-${index}`} className="border-b border-rose-100 py-1 last:border-0">
                  <b>Row {item.row}:</b> {item.error}
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}

      {error && <ErrorState error={error} onRetry={() => load(true)} />}
      {loading ? <Spinner /> : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-xs">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="p-2"><input type="checkbox" aria-label="Select deletable rows on this page" checked={rows.filter(canEditRow).length > 0 && rows.filter(canEditRow).every((row) => selectedIds.includes(row.id))} onChange={(event) => setSelectedIds(event.target.checked ? [...new Set([...selectedIds, ...rows.filter(canEditRow).map((row) => row.id)])] : selectedIds.filter((id) => !rows.some((row) => row.id === id)))} /></th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Product</th>
                  <th className="p-2 text-right">Qty</th>
                  <th className="p-2">External ID</th>
                  <th className="p-2">Party</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/70">
                    <td className="p-2"><input type="checkbox" aria-label={`Select transaction ${row.id}`} disabled={!canEditRow(row) || deleting} checked={selectedIds.includes(row.id)} onChange={() => toggleSelected(row.id)} /></td>
                    <td className="p-2 whitespace-nowrap">{row.transaction_date}</td>
                    <td className="p-2 font-bold">{row.kind}</td>
                    <td className="p-2">{row.product_name}</td>
                    <td className={`p-2 text-right tabular-nums font-semibold ${row.signed_quantity < 0 ? "text-rose-700" : "text-emerald-700"}`}>{row.signed_quantity}</td>
                    <td className="p-2 font-mono break-all">{row.external_id}</td>
                    <td className="p-2">{row.party_name || "—"}</td>
                    <td className="p-2">
                      {canEditRow(row) ? (
                        <button title="Edit quantity" className="rounded border p-1.5 hover:bg-slate-50" onClick={() => editQty(row)}>
                          <Pencil size={13} />
                        </button>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td className="p-5 text-center text-slate-400" colSpan={8}>No transactions found.</td></tr>}
              </tbody>
            </table>
          </div>
          <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
        </Panel>
      )}
    </div>
  );
}
