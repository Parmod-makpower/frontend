
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Truck,
  RefreshCw,
  ChevronDown,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getFGIMS,
  postFGIMS,
  errorMessage,
  rowsOf,
} from "../api/fgImsApi";
import {
  todayISO,
  fmt,
  dateLabel,
} from "../components/fgimsUtils";
import {
  PageTitle,
  Spinner,
  ErrorState,
  btnSecondary,
} from "../components/FGIMSUI";

const CRM_PREFIX = {
  "Ankita Dhingra": "AD-AP",
  "Prince Gupta": "PG-AP",
  "Ajit Mishra": "AM-AP",
  "Harish Sharma": "HS-AP",
  "Simran Khanna": "SK-AP",
  "Rahul Kumar": "RK-AP",
  "Vivek Sharma": "VS-AP",
  "Aarti Singh": "AS-AP",
  "Kritika Jha": "KJ-AP",
};

const PREFIX_TO_CRM = Object.fromEntries(
  Object.entries(CRM_PREFIX).map(([name, prefix]) => [
    prefix.toUpperCase(),
    name,
  ])
);

const getDispatchOrderNumber = (order) => {
  const id = order?.crm_order_id ?? order?.order_id;
  const crmName = String(order?.crm_name || "").trim().toLowerCase();

  const matched = Object.entries(CRM_PREFIX).find(
    ([name]) => name.toLowerCase() === crmName
  );

  if (id && matched) {
    return `${matched[1]}${id}`;
  }

  return (
    order?.order_number ||
    order?.dispatch_search_id ||
    (id ? `CRM-AP${id}` : "")
  );
};

const getServerSearchTerm = (value) => {
  const raw = String(value || "").trim();

  if (!raw) return "";

  const compact = raw.toUpperCase().replace(/\s+/g, "");

  const matchedPrefix = Object.keys(PREFIX_TO_CRM).find(
    (prefix) => compact.startsWith(prefix)
  );

  if (matchedPrefix) {
    const suffix = compact.slice(matchedPrefix.length);

    if (/^\d+$/.test(suffix)) {
      return suffix;
    }

    if (!suffix) {
      return PREFIX_TO_CRM[matchedPrefix];
    }
  }

  return raw;
};

export default function DispatchPage() {
  const [orderNo, setOrderNo] = useState("");
  const [pendingOrders, setPendingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);

  const dropdownRef = useRef(null);
  const orderInputRef = useRef(null);
  const searchTimer = useRef(null);
  const searchRequestRef = useRef(0);
  const searchCacheRef = useRef(new Map());
  const qtyInputRefs = useRef([]);

  const stockMap = {};
  const [selectedLocation, setSelectedLocation] = useState("Delhi");
  const [searchLoading, setSearchLoading] = useState(false);

  const [date, setDate] = useState(todayISO());
  const [remarks, setRemarks] = useState("");
  const [qty, setQty] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const close = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener("mousedown", close);

    return () => {
      document.removeEventListener("mousedown", close);
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const orderResult = await getFGIMS("pending", {
        page: 1,
        page_size: 15,
      });

      const orderRows = rowsOf(orderResult);

      setPendingOrders(orderRows);

      setSelectedOrder((current) =>
        current
          ? orderRows.find(
              (row) =>
                row.crm_order_id === current.crm_order_id
            ) || null
          : null
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Debounced server search with an in-memory query cache. Keep current options
  // visible while the next query is loading to avoid flicker while typing.
  useEffect(() => {
    const search = getServerSearchTerm(orderNo);
    const requestId = ++searchRequestRef.current;
    clearTimeout(searchTimer.current);
    if (!search || search.length < 2) {
      setSearchLoading(false);
      if (!search) setShowOptions(false);
      return;
    }
    const cacheKey = search.trim().toLowerCase();
    if (searchCacheRef.current.has(cacheKey)) {
      setPendingOrders(searchCacheRef.current.get(cacheKey));
      setActiveOptionIndex(0);
      setShowOptions(true);
      setSearchLoading(false);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const result = await getFGIMS("pending", { search, page: 1, page_size: 20 });
        if (requestId === searchRequestRef.current) {
          const found = rowsOf(result);
          searchCacheRef.current.set(cacheKey, found);
          setPendingOrders(found);
          setActiveOptionIndex(0);
          setShowOptions(true);
        }
      } catch (e) {
        if (requestId === searchRequestRef.current) toast.error(errorMessage(e));
      } finally {
        if (requestId === searchRequestRef.current) setSearchLoading(false);
      }
    }, 320);
    return () => clearTimeout(searchTimer.current);
  }, [orderNo]);

  useEffect(() => {
    return () => clearTimeout(searchTimer.current);
  }, []);



  const filteredOrders = useMemo(() => {
    const term = orderNo
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");

    const list = pendingOrders.map((order) => ({
      ...order,
      display_order_number: getDispatchOrderNumber(order),
    }));

    if (!term) {
      return list.slice(0, 20);
    }

    return list
      .filter((order) => {
        const searchable = [
          order.display_order_number,
          order.order_number,
          order.dispatch_search_id,
          order.crm_order_id,
          order.party_name,
          order.crm_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .replace(/\s+/g, "");

        return searchable.includes(term);
      })
      .slice(0, 20);
  }, [orderNo, pendingOrders]);

  const handleOrderSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex(index => Math.min(index + 1, Math.max(filteredOrders.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex(index => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      if (showOptions && filteredOrders[activeOptionIndex]) {
        event.preventDefault();
        selectOrder(filteredOrders[activeOptionIndex]);
      }
    } else if (event.key === "Escape") {
      setShowOptions(false);
    }
  };

  const selectOrder = (order) => {
    setSelectedOrder(order);

    setOrderNo(getDispatchOrderNumber(order));

    const options =
      Array.isArray(order.location_options) &&
      order.location_options.length
        ? order.location_options
        : ["Delhi", "Mumbai"];

    setSelectedLocation((current) =>
      options.includes(current) ? current : options[0]
    );

    setShowOptions(false);
    setActiveOptionIndex(0);
    setQty({});
    setRemarks(order.remarks || "");
  };

  const fillAllPending = () => {
    if (!selectedOrder) return;

    const next = {};

    for (const item of selectedOrder.items || []) {
      next[item.crm_order_item_id] = String(
        item.pending_quantity ?? 0
      );
    }

    setQty(next);
  };

  const validationState = useMemo(() => {
    if (!selectedOrder) {
      return {
        status: "Select Order",
        tone: "neutral",
        message: "Choose an Order No. from the right panel",
      };
    }

    let totalSending = 0;

    for (const item of selectedOrder.items || []) {
      const raw = qty[item.crm_order_item_id];

      if (raw === undefined || raw === "") continue;

      const num = Number(raw);

      if (!Number.isInteger(num) || num < 0) {
        return {
          status: "Error Found",
          tone: "danger",
          message: `Invalid qty for ${item.product_name}`,
        };
      }

      if (num > Number(item.pending_quantity)) {
        return {
          status: "Error Found",
          tone: "danger",
          message: `${item.product_name}: Qty (${num}) exceeds Pending (${item.pending_quantity})`,
        };
      }

      totalSending += num;
    }

    if (totalSending === 0) {
      return {
        status: "Enter Qty",
        tone: "warning",
        message: "Enter Qty To Send in the sheet rows",
      };
    }

    return {
      status: "Ready to Submit",
      tone: "success",
      message: `${fmt(totalSending)} units ready for dispatch`,
    };
  }, [selectedOrder, qty]);

  const totalSending = useMemo(() => {
    if (!selectedOrder) return 0;

    return (selectedOrder.items || []).reduce(
      (sum, item) =>
        sum +
        Math.max(
          0,
          Number(qty[item.crm_order_item_id] || 0)
        ),
      0
    );
  }, [selectedOrder, qty]);

  const totalPending = useMemo(() => {
    if (!selectedOrder) return 0;

    return (selectedOrder.items || []).reduce(
      (sum, item) =>
        sum + Number(item.pending_quantity || 0),
      0
    );
  }, [selectedOrder]);

  const dispatch = async () => {
    if (!selectedOrder) {
      toast.error(
        "Select a pending CRM verified order first"
      );
      return;
    }

    if (!selectedLocation) {
      toast.error("Please select dispatch location");
      return;
    }

    if (validationState.tone === "danger") {
      toast.error(validationState.message);
      return;
    }

    const items = (selectedOrder.items || [])
      .map((item) => ({
        crm_order_item_id: item.crm_order_item_id,
        quantity: Number(
          qty[item.crm_order_item_id] ?? 0
        ),
      }))
      .filter((item) => item.quantity > 0);

    if (!items.length) {
      toast.error(
        "Enter quantity for at least one item"
      );
      return;
    }

    setSaving(true);

    try {
      const saved = await postFGIMS("createDispatch", {
        crm_order_id: selectedOrder.crm_order_id,
        dispatch_date: date,
        location: selectedLocation,
        remarks,
        items,
      });

      if (saved?.sheet_sync_error) {
        toast.error(
          `Dispatch saved, but Main FG sheet sync failed: ${saved.sheet_sync_error}`
        );
      } else {
        toast.success(
          "Dispatch saved and Main FG sheet sync completed"
        );
      }

      setQty({});
      setRemarks("");
      searchCacheRef.current.clear();

      const result = await getFGIMS("pending", {
        search: String(selectedOrder.crm_order_id),
        page: 1,
        page_size: 50,
      });

      const updated = rowsOf(result);

      setPendingOrders(updated);

      const stillPending = updated.find(
        (row) =>
          row.crm_order_id === selectedOrder.crm_order_id
      );

      setSelectedOrder(stillPending || null);

      if (!stillPending) {
        setOrderNo("");
      }
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="DISPATCH ORDER SHEET"
        title="Dispatch orders"
        subtitle="Select a punched CRM verified order, enter the dispatch quantity, and submit."
        actions={
          <button
            type="button"
            className={btnSecondary}
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw
              size={13}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Pending ({fmt(pendingOrders.length)})
          </button>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorState error={error} onRetry={loadData} />
        </div>
      )}

      {loading ? (
        <div className="rounded border border-slate-200 bg-white p-6">
          <Spinner label="Loading pending dispatch orders..." />
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
          {/* LEFT: Order Sheet */}

          <section className="overflow-hidden rounded border border-slate-300 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-3.5 py-2">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-extrabold tracking-tight text-slate-900">
                  Order Sheet
                </h2>

                <span className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-extrabold text-blue-700 tabular-nums">
                  Sending: {fmt(totalSending)} / {fmt(totalPending)}
                </span>
              </div>

              {selectedOrder && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={fillAllPending}
                    className={btnSecondary}
                  >
                    <CheckCircle2
                      size={12}
                      className="text-emerald-600"
                    />
                    Fill All Pending
                  </button>

                  {totalSending > 0 && (
                    <button
                      type="button"
                      onClick={() => setQty({})}
                      className={btnSecondary}
                    >
                      Clear Qty
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-cyan-50 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                    <th className="w-12 border-r border-slate-300 px-2.5 py-2.5 text-center">
                      Sno.
                    </th>
                    <th className="w-32 border-r border-slate-300 px-3 py-2.5">
                      Category
                    </th>
                    <th className="border-r border-slate-300 px-3 py-2.5">
                      FG Name
                    </th>
                    <th className="w-24 border-r border-slate-300 px-2.5 py-2.5 text-right">
                      Pending Qty
                    </th>
                    <th className="w-32 border-r border-slate-300 bg-blue-50/90 px-2.5 py-2.5 text-right text-blue-900">
                      Qty To Send
                    </th>
                    <th className="w-24 border-r border-slate-300 bg-rose-50/80 px-2.5 py-2.5 text-right text-rose-900">
                      Live Stock
                    </th>
                    <th className="w-24 bg-rose-50/80 px-2.5 py-2.5 text-right text-rose-900">
                      Original Qty
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {selectedOrder ? (
                    (selectedOrder.items || []).map((item, idx) => {
                      const val =
                        qty[item.crm_order_item_id] ?? "";

                      const numVal = Number(val || 0);
                      const pending = Number(
                        item.pending_quantity || 0
                      );

                      const liveStock =
                        stockMap[String(item.product_id)];

                      const overPending =
                        val !== "" && numVal > pending;

                      const lowStock =
                        liveStock !== undefined &&
                        numVal > liveStock;

                      return (
                        <tr
                          key={item.crm_order_item_id}
                          className={`transition-colors ${
                            overPending
                              ? "bg-rose-50/60"
                              : numVal > 0
                              ? "bg-emerald-50/30"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="border-r border-slate-200 px-2.5 py-2 text-center font-semibold text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>

                          <td className="border-r border-slate-200 px-3 py-2 text-[11px] font-medium text-slate-600">
                            {item.category_name ||
                              item.category ||
                              "FG"}
                          </td>

                          <td className="border-r border-slate-200 px-3 py-2">
                            <b className="block font-semibold text-slate-900">
                              {item.product_name}
                            </b>

                            <span className="text-[10px] text-slate-400">
                              SKU #{item.product_id} · Dispatched:{" "}
                              {fmt(item.dispatched_quantity)}
                            </span>
                          </td>

                          <td className="border-r border-slate-200 px-2.5 py-2 text-right font-extrabold text-orange-700 tabular-nums">
                            {fmt(pending)}
                          </td>

                          <td className="border-r border-slate-200 bg-blue-50/30 px-2 py-1.5">
                            <input
                              ref={(node) => { qtyInputRefs.current[idx] = node; }}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={val}
                              onKeyDown={(event) => {
                                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                                  event.preventDefault();
                                  const nextIndex = event.key === "ArrowDown" ? idx + 1 : idx - 1;
                                  qtyInputRefs.current[nextIndex]?.focus();
                                  qtyInputRefs.current[nextIndex]?.select();
                                }
                              }}
                              onChange={(e) =>
                                setQty((current) => ({
                                  ...current,
                                  [item.crm_order_item_id]:
                                    e.target.value.replace(/[^0-9]/g, ""),
                                }))
                              }
                              placeholder="0"
                              className={`h-7 w-full rounded border px-2 text-right text-xs font-extrabold tabular-nums outline-none transition ${
                                overPending
                                  ? "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20"
                                  : "border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                              }`}
                            />
                          </td>

                          <td
                            className={`border-r border-slate-200 bg-rose-50/40 px-2.5 py-2 text-right font-bold tabular-nums ${
                              lowStock
                                ? "text-rose-700"
                                : "text-slate-700"
                            }`}
                          >
                            {liveStock !== undefined
                              ? fmt(liveStock)
                              : "—"}
                          </td>

                          <td className="bg-rose-50/40 px-2.5 py-2 text-right font-medium text-slate-600 tabular-nums">
                            {fmt(item.order_quantity)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    Array.from({ length: 8 }).map((_, idx) => (
                      <tr key={idx} className="h-9 bg-white">
                        <td className="border-r border-slate-200 px-2.5 text-center text-[11px] text-slate-300">
                          {idx + 1}
                        </td>
                        <td className="border-r border-slate-200 px-3 text-slate-300">
                          —
                        </td>
                        <td className="border-r border-slate-200 px-3 text-slate-300">
                          {idx === 0
                            ? "Select an Order No. from the right panel to load items..."
                            : ""}
                        </td>
                        <td className="border-r border-slate-200 px-2.5" />
                        <td className="border-r border-slate-200 bg-blue-50/20 px-2.5" />
                        <td className="border-r border-slate-200 bg-rose-50/30 px-2.5" />
                        <td className="bg-rose-50/30 px-2.5" />
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* RIGHT: Order Control Panel */}

          <aside className="space-y-3 rounded border border-slate-300 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] lg:sticky lg:top-26">
            <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Status
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-extrabold ${
                  validationState.tone === "success"
                    ? "bg-emerald-600 text-white"
                    : validationState.tone === "danger"
                    ? "bg-rose-600 text-white"
                    : validationState.tone === "warning"
                    ? "bg-amber-500 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {validationState.tone === "success" ? (
                  <ShieldCheck size={13} />
                ) : validationState.tone === "danger" ? (
                  <AlertTriangle size={13} />
                ) : null}

                {validationState.status}
              </span>
            </div>

            <p className="text-[11px] font-medium text-slate-500">
              {validationState.message}
            </p>

            <div className="divide-y divide-slate-200 rounded border border-slate-300">
              {/* Order Search */}

              <div
                className="grid grid-cols-[112px_1fr] items-center"
                ref={dropdownRef}
              >
                <div className="flex h-full items-center border-r border-slate-300 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-950">
                  Order No.
                </div>

                <div className="relative bg-white">
                  <div className="flex h-9 items-center gap-1 px-2">
                    <Search
                      size={13}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      ref={orderInputRef}
                      value={orderNo}
                      onFocus={() => { setShowOptions(true); setActiveOptionIndex(0); }}
                      onKeyDown={handleOrderSearchKeyDown}
                      onChange={(e) => {
                        const value = e.target.value;
                        setOrderNo(value);
                        setSelectedOrder(null);
                        setActiveOptionIndex(0);
                        setShowOptions(true);

                        if (!value.trim()) {
                          loadData();
                        }
                      }}
                      placeholder="Select or search..."
                      className="min-w-0 flex-1 bg-transparent text-xs font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                      autoComplete="off"
                    />

                    {searchLoading && (
                      <span className="text-[10px] text-blue-600">
                        Searching…
                      </span>
                    )}

                    {orderNo && (
                      <button
                        type="button"
                        onClick={() => {
                          setOrderNo("");
                          setSelectedOrder(null);
                          setQty({});
                          loadData();
                        }}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <X size={13} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setShowOptions((value) => !value)
                      }
                      className="text-slate-500 hover:text-slate-800"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  {showOptions && (
                    <div className="absolute right-0 z-40 mt-1 max-h-72 w-72 overflow-y-auto rounded border border-slate-300 bg-white shadow-xl sm:w-80">
                      {filteredOrders.length ? (
                        filteredOrders.map((order, optionIndex) => (
                          <button
                            type="button"
                            key={order.crm_order_id}
                            role="option"
                            aria-selected={optionIndex === activeOptionIndex}
                            onMouseEnter={() => setActiveOptionIndex(optionIndex)}
                            onClick={() => selectOrder(order)}
                            className={`flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-left last:border-0 ${optionIndex === activeOptionIndex ? "bg-blue-50" : "hover:bg-blue-50"}`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <b className="text-xs font-extrabold text-slate-900">
                                  {order.display_order_number ||
                                    getDispatchOrderNumber(order)}
                                </b>

                                <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.2 text-[9px] font-bold text-emerald-700">
                                  {(order.items || []).length} items
                                </span>
                              </div>

                              <div className="truncate text-[11px] text-slate-600">
                                {order.party_name}
                              </div>
                            </div>

                            <span className="shrink-0 text-[10px] text-slate-400">
                              {dateLabel(order.verified_at)}
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-center text-xs text-slate-500">
                          {searchLoading
                            ? "Searching orders..."
                            : "No pending orders found"}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Date */}

              <div className="grid grid-cols-[112px_1fr] items-center">
                <div className="flex h-full items-center border-r border-slate-300 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-950">
                  Order Date
                </div>

                <div className="bg-slate-50/70 px-2.5 py-2 text-xs font-semibold text-slate-700">
                  {selectedOrder
                    ? dateLabel(selectedOrder.verified_at)
                    : "—"}
                </div>
              </div>

              {/* Dispatch Date */}

              <div className="grid grid-cols-[112px_1fr] items-center">
                <div className="flex h-full items-center border-r border-slate-300 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-950">
                  Dispatch Date
                </div>

                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-9 w-full bg-blue-50/40 px-2.5 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              {/* Party Name */}

              <div className="grid grid-cols-[112px_1fr] items-center">
                <div className="flex h-full items-center border-r border-slate-300 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-950">
                  Party Name
                </div>

                <div
                  className="truncate bg-blue-50/40 px-2.5 py-2 text-xs font-bold text-slate-900"
                  title={selectedOrder?.party_name}
                >
                  {selectedOrder?.party_name || "—"}
                </div>
              </div>

              {/* Dispatch Location */}

              <div className="grid grid-cols-[112px_1fr] items-center">
                <div className="flex h-full items-center gap-1 border-r border-slate-300 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-950">
                  <MapPin size={12} />
                  Location
                </div>

                <select
                  value={selectedLocation}
                  onChange={(e) =>
                    setSelectedLocation(e.target.value)
                  }
                  className="h-9 w-full bg-blue-50/40 px-2.5 text-xs font-semibold text-slate-800 outline-none"
                  disabled={!selectedOrder}
                >
                  <option value="">Select Location</option>

                  {(
                    selectedOrder?.location_options?.length
                      ? selectedOrder.location_options
                      : ["Delhi", "Mumbai"]
                  ).map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Remarks */}

            <div className="overflow-hidden rounded border-2 border-orange-500/80">
              <div className="border-b border-orange-300 bg-orange-50 px-3 py-1.5 text-center text-xs font-extrabold italic text-orange-950">
                Remarks By CRM
              </div>

              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter dispatch remarks, transport or challan details..."
                className="w-full resize-none bg-white p-2.5 text-xs text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Submit */}

            <button
              type="button"
              onClick={dispatch}
              disabled={
                saving ||
                !selectedOrder ||
                !selectedLocation ||
                validationState.tone === "danger"
              }
              className="flex h-10 w-full items-center justify-center gap-2 rounded bg-rose-600 px-4 text-sm font-extrabold tracking-wide text-white shadow-sm transition hover:bg-rose-700 active:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Truck size={16} />
              {saving
                ? "Submitting Dispatch..."
                : "Submit Dispatch"}
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
