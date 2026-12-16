import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { RefreshCw, Search, Download, X, Truck, PackageCheck, MapPin } from "lucide-react";
import { getFGIMS, errorMessage, rowsOf, retryDispatchSheet, downloadLegacyDispatchTemplate, uploadLegacyDispatchFile, getLegacyDispatchImportStatus } from "../api/fgImsApi";
import { daysAgoISO, todayISO, fmt, dateLabel, exportRowsToCsv } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, btnSecondary, btnPrimary, inputClass, selectClass, PageControls, Metric } from "../components/FGIMSUI";
import { useAuth } from "../../context/AuthContext";
import { canDispatch } from "../components/fgimsUtils";

export default function DispatchHistoryPage() {
  const { user } = useAuth();
  const canImportLegacy = canDispatch(user);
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
  const fileRef = useRef(null);
  const [error, setError] = useState("");
  const PAGE_SIZE = 50;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await getFGIMS("dispatches", {
        from_date: from,
        to_date: to,
        page,
        page_size: PAGE_SIZE,
        ...(search ? { search } : {}),
        ...(locationFilter ? { location: locationFilter } : {}),
      });
      setRows(rowsOf(r));
      setCount(Number(r?.count || 0));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [from, to, page, search, locationFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const items = useMemo(
    () =>
      rows.flatMap((d) =>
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
    [rows]
  );

  const pageUnits = useMemo(() => items.reduce((acc, x) => acc + Number(x.quantity || 0), 0), [items]);
  const pageParties = useMemo(() => new Set(items.map((x) => x.party_name).filter(Boolean)).size, [items]);

  const downloadTemplate = async () => {
    try { await downloadLegacyDispatchTemplate(); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  const importLegacy = async (file) => {
    if (!file) return;
    setImporting(true);
    const toastId = toast.loading("Uploading legacy dispatch Excel...");
    try {
      const queued = await uploadLegacyDispatchFile(file);
      toast.loading("Import queued. Processing old dispatch rows in the background...", { id: toastId });
      let result = queued;
      const deadline = Date.now() + 5 * 60 * 1000;
      while (Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 2500));
        result = await getLegacyDispatchImportStatus(queued.id);
        if (result.status === "COMPLETED") break;
        if (result.status === "FAILED") throw new Error(result.error_message || "Legacy import failed.");
        toast.loading(`Import ${String(result.status || "QUEUED").toLowerCase()} · ${result.rows_read || 0} rows scanned`, { id: toastId });
      }
      if (result.status === "COMPLETED") {
        toast.success(`Import complete · ${result.created || 0} added · ${result.updated || 0} updated · ${result.unchanged || 0} unchanged · ${result.skipped || 0} skipped`, { id: toastId, duration: 8000 });
        if (result.errors?.length) toast.error(`First skipped row: ${result.errors[0].row} · ${result.errors[0].error}`, { duration: 9000 });
        load();
      } else {
        toast.loading(`Import is still queued/processing (Job #${queued.id}). You can refresh this page to check again.`, { id: toastId, duration: 10000 });
      }
    } catch (e) { toast.error(errorMessage(e), { id: toastId, duration: 8000 }); }
    finally { setImporting(false); if (fileRef.current) fileRef.current.value = ""; }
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
            <button type="button" className={btnSecondary} onClick={load} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            {canImportLegacy && <>
              <button type="button" className={btnSecondary} onClick={downloadTemplate}>
                <Download size={13} /> Excel Template
              </button>
              <input ref={fileRef} type="file" accept=".xlsx,.xlsm" className="hidden" onChange={e => importLegacy(e.target.files?.[0])} />
              <button type="button" className={btnSecondary} onClick={() => fileRef.current?.click()} disabled={importing}>
                {importing ? <RefreshCw size={13} className="animate-spin"/> : <Download size={13}/>} Import Old Dispatch
              </button>
            </>}
            <button type="button" className={btnSecondary} onClick={exportPage} disabled={!items.length}>
              <Download size={13} /> Export CSV
            </button>
          </>
        }
      />

      {/* Quick Page KPIs */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Metric label="Total dispatch records" value={fmt(count)} note="Matching current filter" icon={Truck} tone="blue" />
        <Metric label="Units on current page" value={fmt(pageUnits)} note={`${fmt(items.length)} product lines`} icon={PackageCheck} tone="green" />
        <Metric label="Parties on page" value={fmt(pageParties)} note="Unique party accounts" icon={MapPin} tone="orange" />
      </div>

      <Panel
        title={`Dispatch log · ${fmt(count)} records`}
        subtitle="Server-filtered by date range, order ID, party name, or location"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearch(searchInput.trim());
          }}
          className="mb-3 grid gap-2 sm:grid-cols-[1fr_160px_145px_145px_auto]"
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
                  setPage(1);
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
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">All locations</option>
            <option value="Delhi">Delhi</option>
            <option value="Mumbai">Mumbai</option>
          </select>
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
