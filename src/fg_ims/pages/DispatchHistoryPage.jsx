import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { RefreshCw, Search, Download, X, Truck, PackageCheck, MapPin } from "lucide-react";
import { getFGIMS, refreshFGIMS, errorMessage, rowsOf, retryDispatchSheet, downloadLegacyDispatchTemplate, uploadLegacyDispatchFile, getLegacyDispatchImportStatus, startLegacyDispatchImport } from "../api/fgImsApi";
import { daysAgoISO, todayISO, fmt, dateLabel, exportRowsToCsv } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, btnSecondary, btnPrimary, inputClass, selectClass, PageControls, Metric } from "../components/FGIMSUI";
import { useAuth } from "../../context/AuthContext";
import { canDispatch } from "../components/fgimsUtils";

export default function DispatchHistoryPage() {
  const { user } = useAuth();
  const canImportLegacy = canDispatch(user);
  const [period, setPeriod] = useState("last_30_days");
  const [from, setFrom] = useState(daysAgoISO(29));
  const [to, setTo] = useState(todayISO());
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importJob, setImportJob] = useState(null);
  const [startingImport, setStartingImport] = useState(false);
  const fileRef = useRef(null);
  const [error, setError] = useState("");
  const PAGE_SIZE = 50;

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    setError("");
    try {
      const r = await (force ? refreshFGIMS : getFGIMS)("dispatches", {
        ...(period === "custom" ? { from_date: from, to_date: to } : { period }),
        page,
        page_size: PAGE_SIZE,
      });
      setRows(rowsOf(r));
      setCount(Number(r?.count || 0));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [period, from, to, page]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  const filteredDispatches = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !term || [row.order_id, row.source_order_id, row.party_name, row.crm_name, row.dispatch_no]
        .filter(Boolean).join(" ").toLowerCase().includes(term);
      const matchesLocation = !locationFilter || String(row.location) === locationFilter || String(row.location_name) === locationFilter;
      return matchesSearch && matchesLocation;
    });
  }, [rows, search, locationFilter]);

  const items = useMemo(
    () =>
      filteredDispatches.flatMap((d) =>
        (d.items || []).map((i) => ({
          ...i,
          dispatch_id: d.id,
          sheet_synced_at: d.sheet_synced_at,
          sheet_sync_error: d.sheet_sync_error,
          dispatch_date: d.dispatch_date,
          party_name: d.party_name,
          location_name: d.location_name,
          dispatch_no: d.dispatch_no,
          remarks: d.remarks,
          order_id: d.order_id || d.order,
        }))
      ),
    [filteredDispatches]
  );

  const pageUnits = useMemo(() => items.reduce((acc, x) => acc + Number(x.quantity || 0), 0), [items]);
  const pageParties = useMemo(() => new Set(items.map((x) => x.party_name).filter(Boolean)).size, [items]);

  const downloadTemplate = async () => {
    try { await downloadLegacyDispatchTemplate(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  const importLegacy = async (file) => {
    if (!file) return;
    const valid = /\.(xlsx|xlsm)$/i.test(file.name);
    if (!valid) { toast.error("Please select an .xlsx or .xlsm Excel file."); return; }
    if (file.size > 50 * 1024 * 1024) { toast.error("Excel file must be 50 MB or smaller."); return; }
    setImporting(true);
    const toastId = toast.loading("Uploading Excel securely...");
    try {
      const queued = await uploadLegacyDispatchFile(file);
      setImportJob({ id: queued.id, status: queued.status || "QUEUED", file_name: queued.file_name || file.name });
      toast.success("Excel uploaded and verified. Click Start Import when ready.", { id: toastId, duration: 6000 });
    } catch (e) { toast.error(errorMessage(e), { id: toastId, duration: 9000 }); }
    finally { setImporting(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const startImport = async () => {
    if (!importJob?.id || startingImport) return;
    setStartingImport(true);
    const toastId = toast.loading("Starting import worker...");
    try {
      await startLegacyDispatchImport(importJob.id);
      setImportJob(current => ({ ...current, status: "PROCESSING" }));
      toast.loading(`Import job #${importJob.id} started. Processing Excel rows...`, { id: toastId });
      const deadline = Date.now() + 30 * 60 * 1000;
      let result = null;
      while (Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        result = await getLegacyDispatchImportStatus(importJob.id);
        setImportJob(current => ({ ...current, ...result }));
        if (result.status === "COMPLETED") break;
        if (result.status === "FAILED") throw new Error(result.error_message || "Import failed. Check the job error details.");
        toast.loading(`Importing · ${fmt(result.rows_read || 0)} rows scanned · ${fmt(result.created || 0)} added`, { id: toastId });
      }
      if (result?.status === "COMPLETED") {
        toast.success(`Import complete · ${fmt(result.created || 0)} added · ${fmt(result.updated || 0)} updated · ${fmt(result.unchanged || 0)} unchanged · ${fmt(result.skipped || 0)} skipped`, { id: toastId, duration: 10000 });
        load();
      } else {
        toast.loading(`Job #${importJob.id} is still processing. You can safely refresh and check its status.`, { id: toastId, duration: 10000 });
      }
    } catch (e) { toast.error(errorMessage(e), { id: toastId, duration: 10000 }); }
    finally { setStartingImport(false); }
  };

  const retrySheet = async (dispatchId) => {
    try {
      await retryDispatchSheet(dispatchId);
      toast.success("Main FG sheet sync completed.");
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const exportPage = () => {
    exportRowsToCsv(
      ["Date", "Source Timestamp", "Dispatch Ref", "Order ID", "Party", "Product", "Qty", "Location", "Remarks", "Sheet Status"],
      items.map((r) => [
        r.dispatch_date,
        r.source_timestamp || "",
        r.dispatch_no,
        r.order_id,
        r.party_name,
        r.product_name,
        r.quantity,
        r.location_name,
        r.remarks || "",
        r.sheet_sync_error ? "Failed" : r.sheet_synced_at ? "Synced" : "Pending",
      ]),
      `fg-ims-dispatch-register-p${page}.csv`
    );
  };

  return (
    <>
      <PageTitle
        eyebrow="DISPATCH AUDIT & HISTORY"
        title="Dispatch register"
        subtitle="Complete server-paginated history of all FG IMS dispatches with order, party, and location filters."
        actions={
          <>
            <button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            {canImportLegacy && <>
              <button type="button" className={btnSecondary} onClick={downloadTemplate}>
                <Download size={13} /> Excel Template
              </button>
              <input ref={fileRef} type="file" accept=".xlsx,.xlsm" className="hidden" onChange={e => importLegacy(e.target.files?.[0])} />
              <button type="button" className={btnSecondary} onClick={() => fileRef.current?.click()} disabled={importing || startingImport}>
                {importing ? <RefreshCw size={13} className="animate-spin"/> : <Download size={13}/>} Upload Excel
              </button>
              {importJob?.status === "QUEUED" && (
                <button type="button" className={btnPrimary} onClick={startImport} disabled={startingImport}>
                  {startingImport ? <RefreshCw size={13} className="animate-spin"/> : <Truck size={13}/>} Start Import
                </button>
              )}
            </>}
            <button type="button" className={btnSecondary} onClick={exportPage} disabled={!items.length}>
              <Download size={13} /> Export CSV
            </button>
          </>
        }
      />

      {importJob && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs">
          <div className="min-w-0">
            <div className="font-bold text-slate-800">Legacy import · Job #{importJob.id}</div>
            <div className="truncate text-slate-600">{importJob.file_name || "Uploaded Excel"} · {importJob.status} · {fmt(importJob.rows_read || 0)} rows scanned · {fmt(importJob.created || 0)} added</div>
            {importJob.error_message && <div className="mt-1 text-rose-700">{importJob.error_message}</div>}
          </div>
          <div className="flex items-center gap-2">
            {importJob.status === "PROCESSING" && <RefreshCw size={14} className="animate-spin text-blue-700" />}
            {importJob.status === "COMPLETED" && <span className="font-bold text-emerald-700">Completed</span>}
            {importJob.status === "FAILED" && <span className="font-bold text-rose-700">Failed</span>}
            <button type="button" className={btnSecondary} onClick={async () => { try { const r = await getLegacyDispatchImportStatus(importJob.id); setImportJob(c => ({ ...c, ...r })); } catch (e) { toast.error(errorMessage(e)); } }}>Check Status</button>
          </div>
        </div>
      )}

      {/* Quick Page KPIs */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Metric label="Total dispatch records" value={fmt(count)} note="Matching current filter" icon={Truck} tone="blue" />
        <Metric label="Units on current page" value={fmt(pageUnits)} note={`${fmt(items.length)} product lines`} icon={PackageCheck} tone="green" />
        <Metric label="Parties on page" value={fmt(pageParties)} note="Unique party accounts" icon={MapPin} tone="orange" />
      </div>

      <Panel
        title={`Dispatch log · ${fmt(count)} records`}
        subtitle="Date range is server-filtered. Order, party, CRM and location filters run locally on the loaded page."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="mb-3 grid gap-2 sm:grid-cols-[1fr_160px_160px_145px_145px_auto]"
        >
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search Order No. or Party..."
              className={`${inputClass} pl-7 pr-7`}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <select
            value={locationFilter}
            onChange={(e) => {
              setLocationFilter(e.target.value);
            }}
            className={selectClass}
          >
            <option value="">All locations</option>
            <option value="Delhi">Delhi</option>
            <option value="Mumbai">Mumbai</option>
          </select>
          <select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className={selectClass} aria-label="Dispatch date range">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="custom">Custom</option>
          </select>
          {period === "custom" && <>
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
          </>}
          <button type="submit" className={btnPrimary}>
            <Search size={13} /> Filter
          </button>
        </form>

        {error ? (
          <ErrorState error={error} onRetry={load} />
        ) : loading ? (
          <Spinner label="Loading dispatch register..." />
        ) : (
          <>
            <DataTable
              compact
              rows={items}
              empty="No dispatch records found in this date range"
              columns={[
                { key: "dispatch_date", label: "Date", render: dateLabel, nowrap: true },
                {
                  key: "dispatch_no",
                  label: "Dispatch Ref",
                  render: (v) => <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">{v ? String(v).slice(0, 8) : "—"}</code>,
                  nowrap: true,
                },
                {
                  key: "order_id",
                  label: "Order No.",
                  render: (v) => <b className="font-bold text-slate-900">{v ?? "—"}</b>,
                  nowrap: true,
                },
                { key: "party_name", label: "Party" },
                { key: "product_name", label: "Product" },
                { key: "source_timestamp", label: "Source Time", render: (v) => v ? new Date(v).toLocaleString("en-IN") : "—", nowrap: true },
                {
                  key: "quantity",
                  label: "Qty",
                  align: "right",
                  render: (v) => <b className="font-extrabold text-blue-700">{fmt(v)}</b>,
                },
                { key: "location_name", label: "Location", nowrap: true },
                {
                  key: "sheet_synced_at",
                  label: "Sheet",
                  render: (_v, row) => row.sheet_sync_error
                    ? <button type="button" onClick={() => retrySheet(row.dispatch_id)} className="font-semibold text-rose-600 underline" title={row.sheet_sync_error}>Failed · Retry</button>
                    : row.sheet_synced_at
                      ? <span className="font-semibold text-emerald-700">Synced</span>
                      : <span className="text-amber-600">Pending</span>,
                },
                {
                  key: "remarks",
                  label: "Remarks",
                  render: (v) => <span className="text-[11px] text-slate-500">{v || "—"}</span>,
                },
              ]}
            />
            <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
          </>
        )}
      </Panel>
    </>
  );
}
