import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useCachedProducts } from "../../hooks/useCachedProducts";

export default function AllProductsPage() {
  const {
    data: allProducts = [],
    isLoading,
    error,
  } = useCachedProducts();

  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return allProducts;

    return allProducts.filter((product) =>
      [
        product.product_name,
        product.sub_category,
        product.id,
        product.cartoon_size,
        product.price,
        product.virtual_stock,
      ]
        .filter((val) => val !== null && val !== undefined)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [allProducts, searchTerm]);

  if (isLoading) {
    return (
      <div className="p-2.5 sm:p-0">
        <div className="rounded border border-slate-300 bg-white px-4 py-8 text-center text-xs font-medium text-slate-500">
          Loading products...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-2.5 sm:p-0">
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          Failed to load products.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-2.5 sm:p-0 pb-20">
      <div className="overflow-hidden rounded border border-slate-300 bg-white">
        {/* ALIGNED HEADER TOOLBAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold text-slate-800">
              All Products
            </span>
            <span className="hidden h-4 w-px bg-slate-300 sm:block" />
            <span className="hidden text-[11px] text-slate-500 sm:inline">
              Cached product catalog &amp; virtual stock
            </span>
            <span className="inline-flex h-6 items-center rounded border border-slate-300 bg-white px-2 text-[10px] font-bold text-slate-700 tabular-nums">
              {allProducts.length.toLocaleString("en-IN")} products
            </span>
          </div>

          {/* Frontend Search Bar */}
          <div className="flex h-7 w-full items-center gap-1.5 rounded border border-slate-300 bg-white px-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 sm:w-64">
            <Search size={12} className="shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, ID, carton..."
              className="w-full bg-transparent text-[11px] text-slate-800 outline-none placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* TABLE SCROLL AREA */}
        <div className="max-h-[72vh] overflow-auto">
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead className="sticky top-0 z-20 bg-slate-100 text-[10px] uppercase tracking-wide text-slate-600 shadow-sm">
              <tr className="text-center">
                <th className="sticky left-0 z-30 w-12 border border-slate-300 bg-slate-100 px-2 py-2">
                  S.No
                </th>
                <th className="min-w-[220px] border border-slate-300 px-3 py-2 text-left">
                  
                </th>
                <th className="w-32 border border-slate-300 px-3 py-2">
                  Product Name
                </th>
                <th className="w-28 border border-slate-300 px-3 py-2">
                  Carton Size
                </th>
                <th className="w-28 border border-slate-300 bg-blue-50 px-3 py-2 text-blue-900">
                  Price
                </th>
                <th className="w-32 border border-slate-300 bg-amber-50 px-3 py-2 text-amber-900">
                  Virtual Stock
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product, index) => (
                  <tr
                    key={product.id ?? product.product_id ?? index}
                    className="text-center transition-colors hover:bg-blue-50/40"
                  >
                    <td className="sticky left-0 z-10 border border-slate-300 bg-slate-50 px-2 py-1 font-semibold text-slate-600 tabular-nums">
                      {index + 1}
                    </td>

                    <td className="border border-slate-300 px-3 py-1 text-left font-medium text-slate-800">
                      {product.sub_category}
                    </td>

                    <td className="border border-slate-300 px-3 py-1 text-left font-medium text-slate-800">
                      {product.product_name }
                    </td>

                    <td className="border border-slate-300 px-3 py-1 tabular-nums text-slate-700">
                      {product.cartoon_size || "--"}
                    </td>

                    <td className="border border-slate-300 bg-blue-50/50 px-3 py-1 font-semibold text-slate-800 tabular-nums">
                      {product.price ?? "--"}
                    </td>

                    <td className="border border-slate-300 bg-amber-50/60 px-3 py-1 font-semibold text-slate-800 tabular-nums">
                      {product.virtual_stock ?? "--"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="border border-slate-300 px-3 py-6 text-center text-slate-400"
                  >
                    {searchTerm.trim()
                      ? `No products matching "${searchTerm.trim()}".`
                      : "No products found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* COMPACT FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-500">
          <span>Tip: Use search to filter products by name, ID, carton or stock</span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {searchTerm.trim()
              ? `Matched ${filteredProducts.length} of ${allProducts.length}`
              : `Showing ${allProducts.length} products`}
          </span>
        </div>
      </div>
    </div>
  );
}