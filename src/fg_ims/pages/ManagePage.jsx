import React, { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Upload, Download, FileSpreadsheet, AlertTriangle } from "lucide-react";
import { getFGIMS, refreshFGIMS, postFGIMS, errorMessage, rowsOf, uploadFGIMSImport, exportFGIMSSheet, downloadFGIMSImportTemplate } from "../api/fgImsApi";
import { PageTitle, Panel, Field, inputClass, selectClass, btnPrimary, btnSecondary, DataTable, Spinner, StatusBadge } from "../components/FGIMSUI";
import toast from "react-hot-toast";

export default function ManagePage() {
  const [locations, setLocations] = useState([]);
  const [sampling, setSampling] = useState([]);
  const [name, setName] = useState("");
  const [product, setProduct] = useState("");
  const [file, setFile] = useState(null);
  const [defaultLoc, setDefaultLoc] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    try {
      const fetcher = force ? refreshFGIMS : getFGIMS;
      const [l, s] = await Promise.all([fetcher("locations"), fetcher("samplingProducts")]);
      setLocations(rowsOf(l));
      setSampling(rowsOf(s));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  const addLocation = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await postFGIMS("locations", { name: name.trim() });
      toast.success("Location added");
      setName("");
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const addSampling = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await postFGIMS("samplingProducts", { product: Number(product), is_active: true });
      toast.success("Sampling product mapped");
      setProduct("");
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const doImport = async () => {
    if (!file) {
      toast.error("Choose a CSV or XLSX file");
      return;
    }
    setSaving(true);
    try {
      const r = await uploadFGIMSImport(file, defaultLoc);
      toast.success(`Import complete · ${r.imported_rows} imported, ${r.error_rows} errors`);
      if (r.errors?.length) toast.error(`${r.errors.length} row errors returned.`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const doTemplate = async () => {
    try {
      await downloadFGIMSImportTemplate();
      toast.success("Excel import template downloaded");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const doExport = async () => {
    setSaving(true);
    try {
      await exportFGIMSSheet();
      toast.success("Legacy stock sheet downloaded");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="ADMINISTRATION & DATA MIGRATION"
        title="Manage & import"
        subtitle="Configure warehouse locations, map sampling SKUs, and run bulk Excel/CSV stock imports."
        actions={
          <button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}>
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Warehouse locations" subtitle="Active locations used across stock, transfers, and dispatch">
          <form onSubmit={addLocation} className="mb-3 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input
              required
              maxLength="120"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Location name (e.g. DELHI / MUMBAI)"
            />
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Plus size={13} /> Add location
            </button>
          </form>
          {loading ? (
            <Spinner />
          ) : (
            <DataTable
              compact
              rows={locations}
              empty="No active locations"
              columns={[
                {
                  key: "name",
                  label: "Location",
                  render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                },
                {
                  key: "is_active",
                  label: "Status",
                  nowrap: true,
                  render: (v) => <StatusBadge status={v ? "Active" : "Inactive"} tone={v ? "success" : "neutral"} />,
                },
                {
                  key: "created_at",
                  label: "Created",
                  nowrap: true,
                  render: (v) => (v ? new Date(v).toLocaleDateString("en-IN") : "—"),
                },
              ]}
            />
          )}
        </Panel>

        <Panel
          title="Sampling product mapping"
          subtitle="Mapped products appear in Sampling Suggestions until dispatched to a party"
        >
          <form onSubmit={addSampling} className="mb-3 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input
              required
              type="number"
              min="1"
              className={inputClass}
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Enter Product Master ID"
            />
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Plus size={13} /> Map product
            </button>
          </form>
          {loading ? (
            <Spinner />
          ) : (
            <DataTable
              compact
              rows={sampling}
              empty="No sampling products mapped"
              columns={[
                {
                  key: "product",
                  label: "ID",
                  render: (v) => <span className="font-mono text-[11px] text-slate-500">#{v}</span>,
                  nowrap: true,
                },
                {
                  key: "product_name",
                  label: "Product Name",
                  render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                },
                {
                  key: "is_active",
                  label: "Status",
                  nowrap: true,
                  render: (v) => <StatusBadge status={v ? "Active" : "Inactive"} tone={v ? "success" : "neutral"} />,
                },
              ]}
            />
          )}
        </Panel>

        <Panel
          title="Historical stock import"
          subtitle="Import the six-column legacy Excel/CSV sheet (positive = IN, negative = OUT)"
          className="xl:col-span-2"
          action={
            <button type="button" className={btnSecondary} onClick={doTemplate}>
              <Download size={13} /> Download .xlsx template
            </button>
          }
        >
          <div className="grid gap-3 md:grid-cols-[1fr_240px_auto] md:items-end">
            <Field label="Select Excel (.xlsx) or CSV file">
              <input
                type="file"
                accept=".csv,.xlsx"
                className="h-8 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 file:mr-2.5 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-0.5 file:text-[11px] file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </Field>
            <Field label="Default location (fallback)">
              <select className={selectClass} value={defaultLoc} onChange={(e) => setDefaultLoc(e.target.value)}>
                <option value="">Select default location</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <button type="button" disabled={saving || !file} className={btnPrimary} onClick={doImport}>
              <Upload size={13} />
              {saving ? "Processing..." : "Import history"}
            </button>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600" />
            <span>
              <b>Expected columns:</b> Date, Item Name, Stock, ID, Party, Date Value. Product names must match the Makpower product master. Max 100,000 rows per batch.
            </span>
          </div>
        </Panel>

        <Panel
          title="Legacy Excel export"
          subtitle="Export current ledger history in the six-column legacy format"
          className="xl:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded border border-emerald-200 bg-emerald-50 text-emerald-700">
                <FileSpreadsheet size={18} />
              </span>
              <div>
                <b className="block text-xs font-bold text-slate-800">Date · Item Name · Stock · ID · Party · Date Value</b>
                <span className="text-[11px] text-slate-500">Generates an .xlsx workbook compatible with legacy FG IMS sheets.</span>
              </div>
            </div>
            <button type="button" disabled={saving} className={btnSecondary} onClick={doExport}>
              <Download size={13} /> Download export (.xlsx)
            </button>
          </div>
        </Panel>
      </div>
    </>
  );
}
