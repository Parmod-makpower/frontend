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
    <div className="min-h-screen bg-slate-50/60 pb-20 md:pb-8">
      <MobilePageHeader title="Check Product Use" />

      <div className="mx-auto  px-4 py-6 md:px-7 md:py-7">
        {/* ======================================================
            HEADER
        ====================================================== */}

        <h2 className="mb-3.5 flex items-center gap-2 text-lg font-semibold text-blue-700 md:text-xl">
          <FaBoxOpen className="text-blue-600" />
          Product Details
        </h2>

        {/* ======================================================
            SEARCH
        ====================================================== */}

        <div ref={searchContainerRef} className="relative mb-5 w-full md:w-96">
          <label
            htmlFor="product-search-input"
            className="mb-1 block text-xs font-semibold text-gray-700 md:text-sm"
          >
            Search Product
          </label>

          <div className="relative">
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 md:text-sm" />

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
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-8 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <FaTimes className="text-xs" />
              </button>
            )}
          </div>

          {/* PRODUCT DROPDOWN */}
          {showDropdown && filteredProducts.length > 0 && (
            <div className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-md">
              {filteredProducts.map((product, index) => (
                <button
                  key={product.product_id}
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    handleSelectProduct(product);
                  }}
                  className={`block w-full cursor-pointer px-3 py-2 text-left text-sm transition ${
                    highlightIndex === index
                      ? "bg-blue-100 text-blue-800"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {product.product_name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ======================================================
            LOADING
        ====================================================== */}

        {loading && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4">
              <div className="h-16 animate-pulse rounded-lg border border-gray-200 bg-white" />
              <div className="h-16 animate-pulse rounded-lg border border-gray-200 bg-white" />
              <div className="col-span-2 h-14 animate-pulse rounded-lg border border-gray-200 bg-white md:col-span-1 md:h-16" />
            </div>
            <div className="h-32 animate-pulse rounded-lg border border-gray-200 bg-white" />
          </div>
        )}

        {/* ======================================================
            ERROR
        ====================================================== */}

        {!loading && error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        {/* ======================================================
            REPORT
        ====================================================== */}

        {report && !loading && (
          <div className="mt-5 space-y-6 md:mt-7 md:space-y-8">
            {/* PRODUCT SUMMARY (Mobile: 2-col + Product strip | Desktop: 3-col) */}
            <div className="grid grid-cols-2 gap-2.5 text-sm text-gray-700 md:grid-cols-3 md:gap-4">
              <div className="rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 md:px-4 md:py-3.5">
                <p className="text-xs text-green-700">Actual Stock</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-green-700 md:text-lg">
                  {report.live_stock}
                </p>
              </div>

              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 md:px-4 md:py-3.5">
                <p className="text-xs text-red-700">Virtual Stock</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-red-700 md:text-lg">
                  {report.virtual_stock}
                </p>
              </div>

              <div className="col-span-2 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 md:col-span-1 md:block md:px-4 md:py-3.5">
                <p className="text-xs text-blue-700">Product</p>
                <p
                  className="truncate font-bold text-blue-700 md:mt-0.5 md:text-lg"
                  title={report.product_name}
                >
                  {report.product_name}
                </p>
              </div>
            </div>

            {/* ALL PENDING ORDERS */}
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
// PENDING ORDERS (Desktop: fg_ims table | Mobile: compact table + sub-row)
// ================================================================

function PendingOrdersSection({ data = [] }) {
  return (
    <section>
      <h2 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-blue-700 md:text-lg">
        <FaHistory className="text-blue-600" />
        Pending Orders
      </h2>

      {!data.length ? (
        <p className="rounded-lg border border-gray-200 bg-white px-4 py-5 text-center text-sm text-gray-500">
          No records found.
        </p>
      ) : (
        <>
          {/* MOBILE */}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white text-xs md:hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="border-b px-2.5 py-1.5 text-left font-medium">
                    Order ID
                  </th>
                  <th className="border-b px-2.5 py-1.5 text-left font-medium">
                    Party
                  </th>
                  <th className="border-b px-2.5 py-1.5 text-right font-medium">
                    Qty
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <FragmentRow key={`${item.order_id || "pending"}-${index}`}>
                    <tr>
                      <td className="px-2.5 py-1.5 font-medium text-gray-800">
                        {item.order_id ?? "-"}
                      </td>
                      <td className="px-2.5 py-1.5 text-gray-700">
                        {item.party ?? "-"}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-semibold tabular-nums text-gray-800">
                        {item.quantity ?? "-"}
                      </td>
                    </tr>
                    <tr className="bg-gray-50/70 text-[11px] text-gray-500">
                      <td colSpan={3} className="px-2.5 py-1">
                        Date: {formatDate(item.order_date)}
                      </td>
                    </tr>
                  </FragmentRow>
                ))}
              </tbody>
            </table>
          </div>

          {/* DESKTOP */}
          <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white md:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  {["Order ID", "Party", "Qty", "Date"].map((header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap border-b px-3 py-2 text-center font-medium"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <tr
                    key={`${item.order_id || "pending"}-${index}`}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.order_id ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.party ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums">
                      {item.quantity ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums">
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
// CRM HISTORY (Desktop: fg_ims table | Mobile: compact table + sub-row)
// ================================================================

function CrmHistorySection({ data = [] }) {
  return (
    <section>
      <h2 className="mb-2.5 flex items-center gap-2 text-base font-semibold text-blue-700 md:text-lg">
        <FaHistory className="text-blue-600" />
        Latest 10 CRM Verification History
      </h2>

      {!data.length ? (
        <p className="rounded-lg border border-gray-200 bg-white px-4 py-5 text-center text-sm text-gray-500">
          No records found.
        </p>
      ) : (
        <>
          {/* MOBILE */}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white text-xs md:hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="border-b px-2 py-1.5 text-left font-medium">
                    Order ID
                  </th>
                  <th className="border-b px-2 py-1.5 text-center font-medium">
                    Status
                  </th>
                  <th className="border-b px-2 py-1.5 text-right font-medium">
                    Qty
                  </th>
                  <th className="border-b px-2 py-1.5 text-center font-medium">
                    Rej
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <FragmentRow key={`${item.order_id || "crm"}-${index}`}>
                    <tr>
                      <td className="px-2 py-1.5 font-medium text-gray-800">
                        {item.order_id ?? "-"}
                      </td>
                      <td className="px-2 py-1.5 text-center text-gray-700">
                        {item.crm_status ?? "-"}
                      </td>
                      <td className="px-2 py-1.5 text-right tabular-nums text-gray-800">
                        {item.approved_qty ?? "-"}
                      </td>
                      <td className="px-2 py-1.5 text-center text-gray-700">
                        {item.is_rejected ? "Yes" : "No"}
                      </td>
                    </tr>
                    <tr className="bg-gray-50/70 text-[11px] text-gray-500">
                      <td colSpan={4} className="px-2 py-1">
                        By: {item.verified_by || "-"} ·{" "}
                        {formatDate(item.verified_at)}
                      </td>
                    </tr>
                  </FragmentRow>
                ))}
              </tbody>
            </table>
          </div>

          {/* DESKTOP */}
          <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white md:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  {[
                    "Order ID",
                    "Status",
                    "Approved Qty",
                    "Rejected",
                    "Verified By",
                    "Verified At",
                  ].map((header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap border-b px-3 py-2 text-center font-medium"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <tr
                    key={`${item.order_id || "crm"}-${index}`}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.order_id ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.crm_status ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums">
                      {item.approved_qty ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.is_rejected ? "Yes" : "No"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center">
                      {item.verified_by ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-center tabular-nums">
                      {formatDate(item.verified_at)}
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
// HELPERS
// ================================================================

function FragmentRow({ children }) {
  return <>{children}</>;
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString();
}