import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Download, Search, PackageCheck, Plus, Power } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getFGIMS, postFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { fmt, exportRowsToCsv, roleOf } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, btnPrimary, btnSecondary, inputClass, PageControls, StatusBadge, selectClass } from "../components/FGIMSUI";

export default function SamplingPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const [rows, setRows] = useState([]), [count, setCount] = useState(0), [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(""), [search, setSearch] = useState("");
  const [productInput, setProductInput] = useState(""), [productSearch, setProductSearch] = useState("");
  const [catalog, setCatalog] = useState([]), [samplingProducts, setSamplingProducts] = useState([]), [newProduct, setNewProduct] = useState("");
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState("");
  const PAGE_SIZE = 50;

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const calls = [getFGIMS("samplingReport", { page, page_size: PAGE_SIZE, search, product_search: productSearch })];
      if (admin) calls.push(getFGIMS("samplingProducts"), getFGIMS("inoutProducts"));
      const results = await Promise.all(calls);
      setRows(rowsOf(results[0])); setCount(Number(results[0]?.count || 0));
      if (admin) { setSamplingProducts(rowsOf(results[1])); setCatalog(rowsOf(results[2])); }
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [page, search, productSearch, admin]);
  useEffect(() => { load(); }, [load]);

  const activeIds = useMemo(() => new Set(samplingProducts.filter(x => x.is_active).map(x => String(x.product))), [samplingProducts]);
  const availableProducts = useMemo(() => catalog.filter(p => !activeIds.has(String(p.product_id))), [catalog, activeIds]);

  const addProduct = async () => {
    if (!newProduct) return toast.error("Select a product to add.");
    setSaving(true);
    try { await postFGIMS("samplingProducts", { product: Number(newProduct), is_active: true }); toast.success("Sampling product added."); setNewProduct(""); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setSaving(false); }
  };
  const toggleProduct = async (row) => {
    setSaving(true);
    try { await postFGIMS("samplingProducts", { product: Number(row.product), is_active: !row.is_active }); toast.success(row.is_active ? "Sampling product disabled." : "Sampling product enabled."); await load(); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setSaving(false); }
  };
  const exportCsv = () => exportRowsToCsv(
    ["Party", "Party ID", "Product", "Product ID", "Status"],
    rows.map(r => [r.party_name, r.party_id, r.product_name, r.product_id, "SAMPLE AVAILABLE"]),
    `fg-ims-sampling-p${page}.csv`
  );

  return <>
    <PageTitle eyebrow="SAMPLING INTELLIGENCE" title="Sampling Report"
      subtitle="Track mapped sampling products that have not yet been dispatched to each assigned party."
      actions={<><button type="button" className={btnSecondary} onClick={load} disabled={loading}><RefreshCw size={13}/> Refresh</button><button type="button" className={btnSecondary} onClick={exportCsv} disabled={!rows.length}><Download size={13}/> Export CSV</button></>} />

    {admin && <Panel title="Sampling Product Setup" subtitle="Add products to the sampling report or disable products that should no longer be tracked." className="mb-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select value={newProduct} onChange={e => setNewProduct(e.target.value)} className={`${selectClass} sm:max-w-md`}>
          <option value="">Select product to add</option>{availableProducts.map(p => <option key={p.product_id} value={p.product_id}>{p.product_name} · #{p.product_id}</option>)}
        </select>
        <button type="button" onClick={addProduct} disabled={saving || !newProduct} className={btnPrimary}><Plus size={13}/> Add Sampling Product</button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-xs"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-2 text-left">Product</th><th className="p-2 text-left">Status</th><th className="p-2 text-right">Action</th></tr></thead>
          <tbody>{samplingProducts.map(p => <tr key={p.id} className="border-t"><td className="p-2 font-semibold text-slate-800">{p.product_name}</td><td className="p-2"><StatusBadge status={p.is_active ? "Active" : "Disabled"} tone={p.is_active ? "success" : "neutral"}/></td><td className="p-2 text-right"><button type="button" disabled={saving} onClick={() => toggleProduct(p)} className={btnSecondary}><Power size={12}/>{p.is_active ? "Disable" : "Enable"}</button></td></tr>)}</tbody>
        </table>
        {!samplingProducts.length && <p className="p-3 text-xs text-slate-500">No sampling products configured yet.</p>}
      </div>
    </Panel>}

    <div className="mb-4 flex items-center gap-2 rounded border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs text-blue-900"><PackageCheck size={15} className="shrink-0 text-blue-600"/><span><b>Pending sample candidates:</b> A party-product row is removed after that product is dispatched to the party.</span></div>
    <Panel title={`Pending Party Samples · ${fmt(count)}`} subtitle="ADMIN sees all parties; CRM sees assigned parties.">
      <form onSubmit={e => { e.preventDefault(); setPage(1); setSearch(searchInput.trim()); setProductSearch(productInput.trim()); }} className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] max-w-xs flex-1"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search party..." className={`${inputClass} pl-7`}/></div>
        <div className="relative min-w-[180px] max-w-xs flex-1"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={productInput} onChange={e => setProductInput(e.target.value)} placeholder="Search sampling product..." className={`${inputClass} pl-7`}/></div>
        <button type="submit" className={btnPrimary}><Search size={13}/> Search</button>
        {(search || productSearch) && <button type="button" className={btnSecondary} onClick={() => { setSearchInput(""); setProductInput(""); setSearch(""); setProductSearch(""); setPage(1); }}>Clear</button>}
      </form>
      {error ? <ErrorState error={error} onRetry={load}/> : loading ? <Spinner label="Loading sampling report..."/> : <>
        <DataTable compact rows={rows} empty="No pending sample suggestions. All mapped products have already been dispatched." columns={[
          { key: "party_name", label: "Party Name", render: v => <b className="font-semibold text-slate-800">{v}</b> },
          { key: "party_id", label: "Party ID", render: v => <span className="font-mono text-[11px] text-slate-500">{v || "—"}</span>, nowrap: true },
          { key: "product_name", label: "Sampling Product", render: v => <b className="font-semibold text-slate-800">{v}</b> },
          { key: "product_id", label: "Product ID", render: v => <span className="font-mono text-[11px] text-slate-500">#{v}</span>, nowrap: true },
          { key: "status", label: "Status", nowrap: true, render: () => <StatusBadge status="Sample Available" tone="info"/> },
        ]}/>
        <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading}/>
      </>}
    </Panel>
  </>;
}
