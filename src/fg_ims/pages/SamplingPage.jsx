import React, { useCallback, useEffect, useState } from "react";
import { Plus, Calculator } from "lucide-react";
import toast from "react-hot-toast";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import { getFGIMS, refreshFGIMS, postFGIMS, rowsOf, errorMessage } from "../api/fgImsApi";
import {
  PageTitle, Panel, Spinner, ErrorState, btnPrimary, btnSecondary,
  inputClass, PageControls,
} from "../components/FGIMSUI";
import { useAuth } from "../../context/AuthContext";
import { roleOf } from "../components/fgimsUtils";

const PAGE_SIZE = 50;

export default function SamplingPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || user?.is_superuser;
  const { data: catalog = [] } = useCachedProducts();
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (force = false) => {
    try {
      setError("");
      setLoading(true);
      const fetcher = force ? refreshFGIMS : getFGIMS;
      const [report, configured] = await Promise.all([
        fetcher("samplingReport", { page, page_size: PAGE_SIZE }),
        fetcher("samplingProducts"),
      ]);
      setRows(rowsOf(report));
      setCount(Number(report?.count || 0));
      setProducts(rowsOf(configured));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!newProduct) return;
    try {
      await postFGIMS("samplingProducts", { product: Number(newProduct), is_active: true });
      toast.success("Sampling product added");
      setNewProduct("");
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const recalc = async () => {
    setWorking(true);
    try {
      const result = await postFGIMS("samplingRecalculate", {});
      toast.success(`Sampling recalculation complete: ${result.updated || 0} rows`);
      setPage(1);
      await load(true);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle title="Sampling" subtitle="Sampling status by party and product. Recalculation runs only when requested." />
        <button className={btnPrimary} disabled={working} onClick={recalc}>
          <Calculator size={14} /> {working ? "Calculating…" : "Recalculate Sampling"}
        </button>
      </div>

      {admin && (
        <Panel title="Sampling Product Master">
          <div className="flex flex-wrap gap-2">
            <select
              className={`${inputClass} max-w-sm`}
              value={newProduct}
              onChange={(event) => setNewProduct(event.target.value)}
            >
              <option value="">Select product</option>
              {catalog.map((product) => {
                const id = product.product_id || product.id;
                return <option key={id} value={id}>{product.product_name || product.name}</option>;
              })}
            </select>
            <button className={btnSecondary} onClick={add} disabled={!newProduct}>
              <Plus size={14} /> Add Product
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {products.map((product) => (
              <span key={product.id} className="rounded border px-2 py-1 text-[11px]">
                {product.product_name}
              </span>
            ))}
          </div>
        </Panel>
      )}

      {error && <ErrorState error={error} onRetry={() => load(true)} />}
      {loading ? <Spinner /> : (
        <Panel title="Sampling Status">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="p-2">Party</th>
                  <th className="p-2">Product</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Sampled Quantity</th>
                  <th className="p-2">Last Calculation</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={`${row.party_name}-${row.product_id}-${index}`} className="border-b">
                    <td className="p-2">{row.party_name}</td>
                    <td className="p-2">{row.product_name}</td>
                    <td className="p-2 font-bold">{row.status}</td>
                    <td className="p-2 text-right tabular-nums">{Number(row.sampled_quantity || 0).toLocaleString("en-IN")}</td>
                    <td className="p-2">{row.last_calculated_at ? new Date(row.last_calculated_at).toLocaleString("en-IN") : "—"}</td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr><td className="p-5 text-center text-slate-400" colSpan={5}>No sampling calculation has been run yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
        </Panel>
      )}
    </div>
  );
}
