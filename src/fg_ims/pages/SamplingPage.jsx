// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { RefreshCw, Download, Search, PackageCheck, Plus, Power } from "lucide-react";
// import toast from "react-hot-toast";
// import { useAuth } from "../../context/AuthContext";
// import { getFGIMS, refreshFGIMS, postFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
// import { fmt, exportRowsToCsv, roleOf } from "../components/fgimsUtils";
// import { PageTitle, Panel, Spinner, ErrorState, DataTable, btnPrimary, btnSecondary, inputClass, PageControls, StatusBadge, selectClass } from "../components/FGIMSUI";

// export default function SamplingPage() {
//   const { user } = useAuth();
//   const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
//   const [rows, setRows] = useState([]), [count, setCount] = useState(0), [page, setPage] = useState(1);
//   const [searchInput, setSearchInput] = useState(""), [search, setSearch] = useState("");
//   const [productInput, setProductInput] = useState(""), [productSearch, setProductSearch] = useState("");
//   const [catalog, setCatalog] = useState([]), [samplingProducts, setSamplingProducts] = useState([]), [newProduct, setNewProduct] = useState("");
//   const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState("");
//   const PAGE_SIZE = 50;

//   const load = useCallback(async (force = false) => {
//     if (!force) setLoading(true); setError("");
//     try {
//       const fetcher = force ? refreshFGIMS : getFGIMS;
//       const calls = [fetcher("samplingReport", { page, page_size: PAGE_SIZE })];
//       if (admin) calls.push(fetcher("samplingProducts"), fetcher("inoutProducts"));
//       const results = await Promise.all(calls);
//       setRows(rowsOf(results[0])); setCount(Number(results[0]?.count || 0));
//       if (admin) { setSamplingProducts(rowsOf(results[1])); setCatalog(rowsOf(results[2])); }
//     } catch (e) { setError(errorMessage(e)); }
//     finally { setLoading(false); }
//   }, [page, admin]);
//   useEffect(() => { load(); }, [load]);
//   useEffect(() => {
//     const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
//     return () => window.clearInterval(timer);
//   }, [load]);

//   const visibleRows = useMemo(() => {
//     const partyTerm = search.trim().toLowerCase();
//     const productTerm = productSearch.trim().toLowerCase();
//     return rows.filter((row) =>
//       (!partyTerm || [row.party_name, row.party_id].filter(Boolean).join(" ").toLowerCase().includes(partyTerm)) &&
//       (!productTerm || [row.product_name, row.product_id].filter(Boolean).join(" ").toLowerCase().includes(productTerm))
//     );
//   }, [rows, search, productSearch]);

//   const activeIds = useMemo(() => new Set(samplingProducts.filter(x => x.is_active).map(x => String(x.product))), [samplingProducts]);
//   const availableProducts = useMemo(() => catalog.filter(p => !activeIds.has(String(p.product_id))), [catalog, activeIds]);

//   const addProduct = async () => {
//     if (!newProduct) return toast.error("Select a product to add.");
//     setSaving(true);
//     try { await postFGIMS("samplingProducts", { product: Number(newProduct), is_active: true }); toast.success("Sampling product added."); setNewProduct(""); await load(); }
//     catch (e) { toast.error(errorMessage(e)); }
//     finally { setSaving(false); }
//   };
//   const toggleProduct = async (row) => {
//     setSaving(true);
//     try { await postFGIMS("samplingProducts", { product: Number(row.product), is_active: !row.is_active }); toast.success(row.is_active ? "Sampling product disabled." : "Sampling product enabled."); await load(); }
//     catch (e) { toast.error(errorMessage(e)); }
//     finally { setSaving(false); }
//   };
//   const exportCsv = () => exportRowsToCsv(
//     ["Party", "Party ID", "Product", "Product ID", "Status"],
//     visibleRows.map(r => [r.party_name, r.party_id, r.product_name, r.product_id, "SAMPLE AVAILABLE"]),
//     `fg-ims-sampling-p${page}.csv`
//   );

//   return <>
//     <PageTitle eyebrow="SAMPLING INTELLIGENCE" title="Sampling Report"
//       subtitle="Track mapped sampling products that have not yet been dispatched to each assigned party."
//       actions={<><button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}><RefreshCw size={13}/> Refresh</button><button type="button" className={btnSecondary} onClick={exportCsv} disabled={!visibleRows.length}><Download size={13}/> Export CSV</button></>} />

//     {admin && <Panel title="Sampling Product Setup" subtitle="Add products to the sampling report or disable products that should no longer be tracked." className="mb-4">
//       <div className="flex flex-col gap-2 sm:flex-row">
//         <select value={newProduct} onChange={e => setNewProduct(e.target.value)} className={`${selectClass} sm:max-w-md`}>
//           <option value="">Select product to add</option>{availableProducts.map(p => <option key={p.product_id} value={p.product_id}>{p.product_name} · #{p.product_id}</option>)}
//         </select>
//         <button type="button" onClick={addProduct} disabled={saving || !newProduct} className={btnPrimary}><Plus size={13}/> Add Sampling Product</button>
//       </div>
//       <div className="mt-3 overflow-x-auto">
//         <table className="w-full min-w-[520px] text-xs"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-2 text-left">Product</th><th className="p-2 text-left">Status</th><th className="p-2 text-right">Action</th></tr></thead>
//           <tbody>{samplingProducts.map(p => <tr key={p.id} className="border-t"><td className="p-2 font-semibold text-slate-800">{p.product_name}</td><td className="p-2"><StatusBadge status={p.is_active ? "Active" : "Disabled"} tone={p.is_active ? "success" : "neutral"}/></td><td className="p-2 text-right"><button type="button" disabled={saving} onClick={() => toggleProduct(p)} className={btnSecondary}><Power size={12}/>{p.is_active ? "Disable" : "Enable"}</button></td></tr>)}</tbody>
//         </table>
//         {!samplingProducts.length && <p className="p-3 text-xs text-slate-500">No sampling products configured yet.</p>}
//       </div>
//     </Panel>}

//     <div className="mb-4 flex items-center gap-2 rounded border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs text-blue-900"><PackageCheck size={15} className="shrink-0 text-blue-600"/><span><b>Pending sample candidates:</b> A party-product row is removed after that product is dispatched to the party.</span></div>
//     <Panel title={`Pending Party Samples · ${fmt(visibleRows.length)} visible`} subtitle="ADMIN sees all parties; CRM sees assigned parties.">
//       <form onSubmit={e => { e.preventDefault(); setSearch(searchInput.trim()); setProductSearch(productInput.trim()); }} className="mb-3 flex flex-wrap items-center gap-2">
//         <div className="relative min-w-[180px] max-w-xs flex-1"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search party..." className={`${inputClass} pl-7`}/></div>
//         <div className="relative min-w-[180px] max-w-xs flex-1"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={productInput} onChange={e => setProductInput(e.target.value)} placeholder="Search sampling product..." className={`${inputClass} pl-7`}/></div>
//         <button type="submit" className={btnPrimary}><Search size={13}/> Search</button>
//         {(search || productSearch) && <button type="button" className={btnSecondary} onClick={() => { setSearchInput(""); setProductInput(""); setSearch(""); setProductSearch(""); }}>Clear</button>}
//       </form>
//       {error ? <ErrorState error={error} onRetry={load}/> : loading ? <Spinner label="Loading sampling report..."/> : <>
//         <DataTable compact rows={visibleRows} empty="No pending sample suggestions. All mapped products have already been dispatched." columns={[
//           { key: "party_name", label: "Party Name", render: v => <b className="font-semibold text-slate-800">{v}</b> },
//           { key: "party_id", label: "Party ID", render: v => <span className="font-mono text-[11px] text-slate-500">{v || "—"}</span>, nowrap: true },
//           { key: "product_name", label: "Sampling Product", render: v => <b className="font-semibold text-slate-800">{v}</b> },
//           { key: "product_id", label: "Product ID", render: v => <span className="font-mono text-[11px] text-slate-500">#{v}</span>, nowrap: true },
//           { key: "status", label: "Status", nowrap: true, render: () => <StatusBadge status="Sample Available" tone="info"/> },
//         ]}/>
//         <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading}/>
//       </>}
//     </Panel>
//   </>;
// }



import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Download, Search, PackageCheck, Plus, Power, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import { useCachedSSUsers } from "../../auth/useSS";
import { getFGIMS, refreshFGIMS, postFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { fmt, exportRowsToCsv, roleOf } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, btnPrimary, btnSecondary, inputClass, StatusBadge } from "../components/FGIMSUI";

const normalize = (value) => String(value ?? "").trim().toLocaleLowerCase();
const productLabel = (product) => product?.product_name || product?.name || `Product #${product?.product_id}`;

export default function SamplingPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;

  // Master data is already cached by the main application. Do not fetch it from FG-IMS APIs.
  const { data: allProducts = [], isLoading: productsLoading } = useCachedProducts();
  const { data: ssUsers = [], isLoading: usersLoading } = useCachedSSUsers();

  const [samplingProducts, setSamplingProducts] = useState([]);
  const [dispatchPairs, setDispatchPairs] = useState([]);
  const [outPairs, setOutPairs] = useState([]);
  const [partySearch, setPartySearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [setupSearch, setSetupSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [showProductOptions, setShowProductOptions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (force = false) => {
    setError("");
    setLoading(true);
    try {
      const fetcher = force ? refreshFGIMS : getFGIMS;
      const calls = [fetcher("samplingReport")];
      if (admin) calls.push(fetcher("samplingProducts"));
      const results = await Promise.all(calls);
      const report = results[0] || {};
      setDispatchPairs(Array.isArray(report.dispatch_pairs) ? report.dispatch_pairs : []);
      setOutPairs(Array.isArray(report.out_pairs) ? report.out_pairs : []);
      if (admin) setSamplingProducts(rowsOf(results[1]));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => { load(); }, [load]);

  const activeSamplingProducts = useMemo(
    () => samplingProducts.filter((item) => item.is_active),
    [samplingProducts]
  );

  const activeProductIds = useMemo(
    () => new Set(activeSamplingProducts.map((item) => String(item.product))),
    [activeSamplingProducts]
  );

  // Use cached SS users for party and CRM information. item.id is the SS/party ID.
  const parties = useMemo(() => {
    const list = Array.isArray(ssUsers) ? ssUsers : rowsOf(ssUsers);
    return list
      .filter((item) => String(item.role || "").toUpperCase() === "SS" && item.is_active !== false)
      .map((item) => ({
        id: item.id,
        partyName: item.party_name || item.name || item.user_id || `Party #${item.id}`,
        crmName: item.crm_name || "Unassigned CRM",
      }))
      .filter((item) => item.id != null)
      .sort((a, b) => a.crmName.localeCompare(b.crmName) || a.partyName.localeCompare(b.partyName));
  }, [ssUsers]);

  const visibleProducts = useMemo(() => {
    const term = normalize(productSearch);
    return activeSamplingProducts.filter((config) => {
      const id = String(config.product);
      const product = allProducts.find((item) => String(item.product_id) === id);
      const name = config.product_name || productLabel(product);
      const aliases = Array.isArray(product?.sale_names) ? product.sale_names.join(" ") : product?.sale_names;
      return !term || normalize(`${name} ${id} ${aliases || ""}`).includes(term);
    }).map((config) => {
      const product = allProducts.find((item) => String(item.product_id) === String(config.product));
      return { ...config, product_name: config.product_name || productLabel(product) };
    });
  }, [activeSamplingProducts, allProducts, productSearch]);

  const visibleParties = useMemo(() => {
    const term = normalize(partySearch);
    return parties.filter((party) => !term || normalize(`${party.partyName} ${party.id} ${party.crmName}`).includes(term));
  }, [parties, partySearch]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const party of visibleParties) {
      if (!map.has(party.crmName)) map.set(party.crmName, []);
      map.get(party.crmName).push(party);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [visibleParties]);

  const sampledDispatchSet = useMemo(() => new Set(
    dispatchPairs.map((pair) => `${pair.party_id}:${pair.product_id}`)
  ), [dispatchPairs]);
  const sampledOutSet = useMemo(() => new Set(
    outPairs.map((pair) => `${normalize(pair.party_name)}:${pair.product_id}`)
  ), [outPairs]);

  const isSampled = (party, product) =>
    sampledDispatchSet.has(`${party.id}:${product.product}`) ||
    sampledOutSet.has(`${normalize(party.partyName)}:${product.product}`);

  const productCatalog = useMemo(() => {
    const term = normalize(setupSearch);
    return allProducts.filter((product) => {
      if (product?.product_id == null || activeProductIds.has(String(product.product_id))) return false;
      const aliases = Array.isArray(product.sale_names) ? product.sale_names.join(" ") : product.sale_names;
      return !term || normalize(`${productLabel(product)} ${product.product_id} ${aliases || ""}`).includes(term);
    });
  }, [allProducts, activeProductIds, setupSearch]);

  const addProduct = async () => {
    if (!selectedProduct) return toast.error("Select a product first.");
    setSaving(true);
    try {
      await postFGIMS("samplingProducts", { product: Number(selectedProduct), is_active: true });
      toast.success("Sampling product added.");
      setSelectedProduct("");
      setSetupSearch("");
      await load(true);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleProduct = async (row) => {
    setSaving(true);
    try {
      await postFGIMS("samplingProducts", { product: Number(row.product), is_active: !row.is_active });
      toast.success(row.is_active ? "Sampling product disabled." : "Sampling product enabled.");
      await load(true);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const rows = [];
    for (const [crm, crmParties] of groups) {
      for (const party of crmParties) {
        for (const product of visibleProducts) {
          rows.push([crm, party.partyName, product.product_name, isSampled(party, product) ? "DONE" : "PENDING"]);
        }
      }
    }
    exportRowsToCsv(["CRM", "Party", "Sampling Product", "Sampling Status"], rows, "fg-ims-sampling.csv");
  };

  const pageLoading = loading || productsLoading || usersLoading;

  return <>
    <PageTitle eyebrow="SAMPLING INTELLIGENCE" title="Sampling Report"
      subtitle="CRM-wise assigned parties with product sampling status."
      actions={<>
        <button type="button" className={btnSecondary} onClick={() => load(true)} disabled={pageLoading}><RefreshCw size={13} className={pageLoading ? "animate-spin" : ""}/> Refresh</button>
        <button type="button" className={btnSecondary} onClick={exportCsv} disabled={!visibleParties.length || !visibleProducts.length}><Download size={13}/> Export CSV</button>
      </>} />

    {admin && <Panel title="Sampling Product Setup" subtitle="Search the cached product list and add products to the sampling matrix." className="mb-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={setupSearch} onChange={(e) => { setSetupSearch(e.target.value); setSelectedProduct(""); setShowProductOptions(true); }}
            onFocus={() => setShowProductOptions(true)} placeholder="Search all products by name / sale name / ID..." className={`${inputClass} pl-7`} />
          {showProductOptions && setupSearch && <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded border border-slate-200 bg-white shadow-lg">
            {productCatalog.length ? productCatalog.map((product) => <button key={product.product_id} type="button"
              onClick={() => { setSelectedProduct(String(product.product_id)); setSetupSearch(`${productLabel(product)} · #${product.product_id}`); setShowProductOptions(false); }}
              className="block w-full border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-blue-50">
              <span className="font-semibold text-slate-800">{productLabel(product)}</span><span className="ml-2 text-slate-400">#{product.product_id}</span>
            </button>) : <p className="px-3 py-3 text-xs text-slate-500">No matching products found.</p>}
          </div>}
        </div>
        <button type="button" onClick={addProduct} disabled={saving || !selectedProduct} className={btnPrimary}><Plus size={13}/> Add Sampling Product</button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[440px] text-xs"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-2 text-left">Product</th><th className="p-2 text-left">Status</th><th className="p-2 text-right">Action</th></tr></thead>
          <tbody>{samplingProducts.map((item) => {
            const product = allProducts.find((p) => String(p.product_id) === String(item.product));
            return <tr key={item.id} className="border-t"><td className="p-2 font-semibold text-slate-800">{item.product_name || productLabel(product)}</td>
              <td className="p-2"><StatusBadge status={item.is_active ? "Active" : "Disabled"} tone={item.is_active ? "success" : "neutral"}/></td>
              <td className="p-2 text-right"><button type="button" disabled={saving} onClick={() => toggleProduct(item)} className={btnSecondary}><Power size={12}/>{item.is_active ? "Disable" : "Enable"}</button></td></tr>;
          })}</tbody>
        </table>
        {!samplingProducts.length && <p className="p-3 text-xs text-slate-500">No sampling products configured yet.</p>}
      </div>
    </Panel>}

    <Panel title={`CRM → Assigned Party → Sampling Status`} subtitle="✓ = Sampling done · ✕ = Sampling pending. Quantity is not displayed.">
      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="relative"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={partySearch} onChange={(e) => setPartySearch(e.target.value)} placeholder="Search party / CRM..." className={`${inputClass} pl-7`}/></div>
        <div className="relative"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search sampling product..." className={`${inputClass} pl-7`}/></div>
      </div>
      {error ? <ErrorState error={error} onRetry={() => load(true)}/> : pageLoading ? <Spinner label="Loading sampling data..."/> : !visibleProducts.length ? <p className="py-8 text-center text-xs text-slate-500">No active sampling products found.</p> : !groups.length ? <p className="py-8 text-center text-xs text-slate-500">No assigned parties found.</p> :
     
<div className="overflow-x-auto border border-amber-200">
  <table className="w-full min-w-max border-collapse text-xs text-slate-800">

    <thead>
      <tr className="bg-yellow-300 text-black">
        <th className="sticky left-0 z-20 min-w-[115px] border border-yellow-400 px-3 py-3 text-center font-bold">
          Sales Person
        </th>

        <th className="sticky left-[115px] z-20 min-w-[230px] border border-yellow-400 bg-yellow-300 px-3 py-3 text-center font-bold">
          PARTY NAME
        </th>

        {visibleProducts.map((product) => (
          <th
            key={product.product}
            className="min-w-[115px] border border-yellow-400 px-3 py-3 text-center font-bold whitespace-nowrap"
          >
            {product.product_name}
          </th>
        ))}
      </tr>
    </thead>

    <tbody>
      {visibleParties.map((party) => (
        <tr
          key={party.id}
          className="bg-[#fff2cc] hover:bg-amber-100"
        >
          <td className="sticky left-0 z-10 border border-[#e5d6b5] bg-[#fff2cc] px-3 py-2 text-center font-medium whitespace-normal">
            {party.crmName}
          </td>

          <td className="sticky left-[115px] z-10 border border-[#e5d6b5] bg-[#fff2cc] px-3 py-2 text-center font-medium whitespace-nowrap">
            {party.partyName}
          </td>

          {visibleProducts.map((product) => {
            const done = isSampled(party, product);

            return (
              <td
                key={product.product}
                className="border border-[#e5d6b5] px-3 py-2 text-center"
              >
                {done ? (
                  <CheckCircle2
                    size={18}
                    className="mx-auto text-green-600"
                    aria-label="Sampling done"
                  />
                ) : (
                  <XCircle
                    size={18}
                    className="mx-auto text-red-500"
                    aria-label="Sampling pending"
                  />
                )}
              </td>
            );
          })}
        </tr>
      ))}

      {!visibleParties.length && (
        <tr>
          <td
            colSpan={visibleProducts.length + 2}
            className="px-4 py-8 text-center text-slate-500"
          >
            No parties found.
          </td>
        </tr>
      )}
    </tbody>

  </table>
</div>
}
    </Panel>
  </>;
}
