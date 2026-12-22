import { useEffect, useMemo, useRef, useState } from "react";
import { FaSearch, FaBoxOpen, FaHistory, FaTimes } from "react-icons/fa";

import API from "../api/axios";
import { useCachedProducts } from "../hooks/useCachedProducts";
import MobilePageHeader from "../components/MobilePageHeader";

export default function ProductUsageReportPage() {
  const [productId, setProductId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [showDropdown, setShowDropdown] = useState(false);

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  const searchContainerRef = useRef(null);
  const { data: allProducts = [] } = useCachedProducts();

  // Outside click closes product dropdown
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
        setHighlightIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // ============================================================
  // PRODUCT SEARCH
  // ============================================================

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return [];
    }

    return allProducts
      .filter((product) =>
        String(product?.product_name || "")
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 20);
  }, [allProducts, searchTerm]);

  // ============================================================
  // FETCH REPORT
  // ============================================================

  const fetchReport = async (id) => {
    const finalId = id || productId;

    if (!finalId) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await API.get(`usage/${finalId}/`);

      setReport(response.data);
    } catch {
      setReport(null);
      setError("Product not found or server error.");
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SELECT & CLEAR PRODUCT
  // ============================================================

  const handleSelectProduct = (product) => {
    if (!product?.product_id) {
      return;
    }

    setProductId(product.product_id);
    setSearchTerm(product.product_name || "");
    setShowDropdown(false);
    setHighlightIndex(-1);

    fetchReport(product.product_id);
  };

  const handleClearSearch = () => {
    setProductId("");
    setSearchTerm("");
    setShowDropdown(false);
    setHighlightIndex(-1);
    setReport(null);
    setError(null);
  };

  // ============================================================
  // KEYBOARD NAVIGATION
  // ============================================================

  const handleKeyDown = (event) => {
    if (!filteredProducts.length) {
      if (event.key === "Escape") {
        setShowDropdown(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightIndex((previous) =>
        previous < filteredProducts.length - 1 ? previous + 1 : 0
      );
      setShowDropdown(true);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightIndex((previous) =>
        previous <= 0 ? filteredProducts.length - 1 : previous - 1
      );
      setShowDropdown(true);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selectedProduct =
        filteredProducts[highlightIndex] || filteredProducts[0];
      if (selectedProduct) {
        handleSelectProduct(selectedProduct);
      }
      return;
    }

    if (event.key === "Escape") {
      setShowDropdown(false);
      setHighlightIndex(-1);
    }
  };

  // ============================================================
  // SEARCH CHANGE
  // ============================================================

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchTerm(value);
    setShowDropdown(Boolean(value.trim()));
    setHighlightIndex(-1);

    if (!value.trim()) {
      setProductId("");
      setReport(null);
      setError(null);
    }
  };

  const pendingOrders = Array.isArray(report?.pending_orders)
    ? report.pending_orders
    : [];
  const crmHistory = Array.isArray(report?.crm_history)
    ? report.crm_history
    : [];

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 md:pb-8">
      <MobilePageHeader title="Check Product Use" />

      <div className="mx-auto px-4 py-5 md:px-7 md:py-7">
        {/* ======================================================
            HEADER + SEARCH BAR
        ====================================================== */}

        <div className="mb-5 flex flex-col gap-3.5 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-blue-700">
              Stock &amp; Usage Audit
            </div>
            <h2 className="mt-0.5 flex items-center gap-2 text-lg font-bold text-slate-900 md:text-xl">
              <FaBoxOpen className="text-blue-600" />
              Product Details
            </h2>
          </div>

          <div ref={searchContainerRef} className="relative w-full md:w-88">
            <label
              htmlFor="product-search-input"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
            >
              Search Product
            </label>

            <div className="relative">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />

              <input
                id="product-search-input"
                type="text"
                autoComplete="off"
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (searchTerm.trim()) {
                    setShowDropdown(true);
                  }
                }}
                placeholder="Type product name..."
                className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-9 pr-8 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>

            {showDropdown && filteredProducts.length > 0 && (
              <div className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-md">
                {filteredProducts.map((product, index) => (
                  <button
                    key={product.product_id}
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSelectProduct(product);
                    }}
                    className={`block w-full cursor-pointer px-3 py-2 text-center text-xs font-medium transition md:text-sm ${
                      highlightIndex === index
                        ? "bg-blue-50 text-blue-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {product.product_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ======================================================
            LOADING
        ====================================================== */}

        {loading && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 md:gap-3.5">
              <div className="h-16 animate-pulse rounded-md border border-slate-200 bg-white" />
              <div className="h-16 animate-pulse rounded-md border border-slate-200 bg-white" />
              <div className="h-16 animate-pulse rounded-md border border-slate-200 bg-white" />
            </div>
            <div className="h-36 animate-pulse rounded-md border border-slate-200 bg-white" />
          </div>
        )}

        {/* ======================================================
            ERROR
        ====================================================== */}

        {!loading && error && (
          <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* ======================================================
            REPORT
        ====================================================== */}

        {report && !loading && (
          <div className="space-y-5 md:space-y-6">
            {/* COMPACT REGISTER KPI STRIP */}
            <div className="grid grid-cols-3 gap-2 md:gap-3.5">
              <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5 md:px-4">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 md:text-[11px]">
                  Actual Stock
                </div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums text-emerald-700 md:text-lg">
                  {formatNumber(report.live_stock)}
                </div>
              </div>

              <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5 md:px-4">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 md:text-[11px]">
                  Virtual Stock
                </div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums text-rose-700 md:text-lg">
                  {formatNumber(report.virtual_stock)}
                </div>
              </div>

              <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5 md:px-4">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 md:text-[11px]">
                  Product
                </div>
                <div
                  className="mt-0.5 truncate text-sm font-extrabold text-blue-700 md:text-lg"
                  title={report.product_name}
                >
                  {report.product_name ?? "-"}
                </div>
              </div>
            </div>

            {/* PENDING ORDERS */}
            <PendingOrdersSection data={pendingOrders} />

            {/* LATEST 10 CRM HISTORY */}
            <CrmHistorySection data={crmHistory} />
          </div>
        )}
      </div>
    </div>
  );
}

// ================================================================
// PENDING ORDERS
// ================================================================

function PendingOrdersSection({ data = [] }) {
  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 md:px-4">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          <FaHistory className="text-blue-600" />
          Pending orders
        </h3>
        <span className="text-xs font-semibold tabular-nums text-slate-500">
          {data.length} {data.length === 1 ? "record" : "records"}
        </span>
      </div>

      {!data.length ? (
        <p className="px-4 py-6 text-center text-xs text-slate-500 md:text-sm">
          No pending orders found.
        </p>
      ) : (
        <>
          {/* MOBILE: CLEAN REGISTER LIST */}
          <div className="divide-y divide-slate-200/80 text-xs md:hidden">
            {data.map((item, index) => (
              <div
                key={`${item.order_id || "pending"}-${index}`}
                className="space-y-0.5 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
                    {item.order_id ?? "-"}
                  </code>
                  <span className="font-extrabold tabular-nums text-blue-700">
                    {formatNumber(item.quantity)}
                  </span>
                </div>
                <div className="font-medium text-slate-800">
                  {item.party ?? "-"}
                </div>
                <div className="text-[11px] tabular-nums text-slate-500">
                  {formatDate(item.order_date)}
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP: BORDERED REGISTER TABLE */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full table-fixed border-collapse text-xs">
              <thead>
                <tr className="divide-x divide-slate-200/80 border-b border-slate-200 bg-slate-100 text-[11px] font-semibold uppercase text-slate-600">
                  <th className="w-40 px-3.5 py-2 text-center">Order No.</th>
                  <th className="px-3.5 py-2 text-center">Party</th>
                  <th className="w-24 px-3.5 py-2 text-center">Qty</th>
                  <th className="w-48 px-3.5 py-2 text-center">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {data.map((item, index) => (
                  <tr
                    key={`${item.order_id || "pending"}-${index}`}
                    className="divide-x divide-slate-200/80 transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-3.5 py-2 text-center">
                      <code className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-800">
                        {item.order_id ?? "-"}
                      </code>
                    </td>
                    <td className="truncate px-3.5 py-2 text-center font-medium text-slate-800">
                      {item.party ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-center font-extrabold tabular-nums text-blue-700">
                      {formatNumber(item.quantity)}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-center tabular-nums text-slate-600">
                      {formatDate(item.order_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

// ================================================================
// CRM HISTORY
// ================================================================

function CrmHistorySection({ data = [] }) {
  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 md:px-4">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          <FaHistory className="text-blue-600" />
          Latest 10 CRM verification history
        </h3>
        <span className="text-xs font-semibold tabular-nums text-slate-500">
          {data.length} {data.length === 1 ? "record" : "records"}
        </span>
      </div>

      {!data.length ? (
        <p className="px-4 py-6 text-center text-xs text-slate-500 md:text-sm">
          No CRM verification history found.
        </p>
      ) : (
        <>
          {/* MOBILE: CLEAN REGISTER LIST */}
          <div className="divide-y divide-slate-200/80 text-xs md:hidden">
            {data.map((item, index) => {
              const isApproved = String(item.crm_status || "")
                .toUpperCase()
                .includes("APPROV");

              return (
                <div
                  key={`${item.order_id || "crm"}-${index}`}
                  className="space-y-0.5 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
                      {item.order_id ?? "-"}
                    </code>
                    <span
                      className={`text-[11px] font-bold ${
                        isApproved ? "text-emerald-700" : "text-slate-700"
                      }`}
                    >
                      {item.crm_status ?? "-"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-700">
                    <span>
                      Qty:{" "}
                      <b className="font-extrabold tabular-nums text-blue-700">
                        {formatNumber(item.approved_qty)}
                      </b>{" "}
                      · Rej: <b>{item.is_rejected ? "Yes" : "No"}</b>
                    </span>
                    <span className="truncate font-medium text-slate-700">
                      {item.verified_by || "-"}
                    </span>
                  </div>
                  <div className="text-[11px] tabular-nums text-slate-500">
                    {formatDate(item.verified_at)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* DESKTOP: BORDERED REGISTER TABLE */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full table-fixed border-collapse text-xs">
              <thead>
                <tr className="divide-x divide-slate-200/80 border-b border-slate-200 bg-slate-100 text-[11px] font-semibold uppercase text-slate-600">
                  <th className="w-40 px-3.5 py-2 text-center">Order No.</th>
                  <th className="w-32 px-3.5 py-2 text-center">Status</th>
                  <th className="w-32 px-3.5 py-2 text-center">Approved Qty</th>
                  <th className="w-24 px-3.5 py-2 text-center">Rejected</th>
                  <th className="w-40 px-3.5 py-2 text-center">Verified By</th>
                  <th className="w-48 px-3.5 py-2 text-center">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {data.map((item, index) => {
                  const isApproved = String(item.crm_status || "")
                    .toUpperCase()
                    .includes("APPROV");

                  return (
                    <tr
                      key={`${item.order_id || "crm"}-${index}`}
                      className="divide-x divide-slate-200/80 transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-3.5 py-2 text-center">
                        <code className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-800">
                          {item.order_id ?? "-"}
                        </code>
                      </td>
                      <td
                        className={`whitespace-nowrap px-3.5 py-2 text-center font-semibold ${
                          isApproved ? "text-emerald-700" : "text-slate-700"
                        }`}
                      >
                        {item.crm_status ?? "-"}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2 text-center font-extrabold tabular-nums text-blue-700">
                        {formatNumber(item.approved_qty)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2 text-center text-slate-600">
                        {item.is_rejected ? "Yes" : "No"}
                      </td>
                      <td className="truncate px-3.5 py-2 text-center text-slate-700">
                        {item.verified_by ?? "-"}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2 text-center tabular-nums text-slate-600">
                        {formatDate(item.verified_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

// ================================================================
// HELPERS
// ================================================================

function formatNumber(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  const num = Number(value);
  if (Number.isNaN(num)) {
    return String(value);
  }

  return num.toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN");
}