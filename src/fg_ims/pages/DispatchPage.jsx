
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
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
  refreshFGIMS,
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

const readDispatchDraft = (key) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

export default function DispatchPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const storageKey = `fgims-dispatch-draft:${user?.id || user?.user_id || user?.username || "current"}`;
  const initialDraft = useMemo(() => readDispatchDraft(storageKey), [storageKey]);
  const stockMap = {};

  const [orderNo, setOrderNo] = useState(initialDraft?.selectedOrder?.order_number || "");
  const [selectedOrderId, setSelectedOrderId] = useState(initialDraft?.selectedOrderId || initialDraft?.selectedOrder?.crm_order_id || null);
  const [selectedOrder, setSelectedOrder] = useState(initialDraft?.selectedOrder || null);
  const [showOptions, setShowOptions] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState(initialDraft?.selectedLocation || "Delhi");
  const [date, setDate] = useState(initialDraft?.date || todayISO());
  const [remarks, setRemarks] = useState(initialDraft?.remarks || "");
  const [qty, setQty] = useState(initialDraft?.qty || {});
  const [saving, setSaving] = useState(false);

  const dropdownRef = useRef(null);
  const orderInputRef = useRef(null);
  const qtyInputRefs = useRef([]);
  const remarksRef = useRef(null);

  const {
    data: orderIdResponse,
    isLoading: loading,
    isFetching: refreshingOrders,
    error: orderListError,
    refetch: refetchOrderIds,
  } = useQuery({
    queryKey: ["fgims", "dispatch-order-ids"],
    queryFn: () => refreshFGIMS("pending", { mode: "ids" }),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });

  const {
    data: selectedOrderResponse,
    isLoading: orderDetailLoading,
    error: orderDetailError,
    isFetching: orderDetailFetching,
  } = useQuery({
    queryKey: ["fgims", "pending-order", selectedOrderId],
    queryFn: () => getFGIMS("pending", { order_id: selectedOrderId }),
    enabled: Boolean(selectedOrderId && (!selectedOrder || Number(selectedOrder.crm_order_id) !== Number(selectedOrderId))),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  useEffect(() => {
    if (orderDetailFetching || orderDetailError || !selectedOrderResponse || Number(selectedOrderResponse.crm_order_id) !== Number(selectedOrderId)) return;
    setSelectedOrder(selectedOrderResponse);
    setRemarks((current) => current || selectedOrderResponse.remarks || "");
    setOrderNo(selectedOrderResponse.order_number || getDispatchOrderNumber(selectedOrderResponse));
  }, [selectedOrderResponse, selectedOrderId, orderDetailFetching, orderDetailError]);

  useEffect(() => {
    if (!selectedOrderId && !selectedOrder) {
      localStorage.removeItem(storageKey);
      return;
    }
    localStorage.setItem(storageKey, JSON.stringify({
      selectedOrderId,
      selectedOrder,
      selectedLocation,
      date,
      remarks,
      qty,
    }));
  }, [storageKey, selectedOrderId, selectedOrder, selectedLocation, date, remarks, qty]);

  useEffect(() => {
    if (orderListError) toast.error(errorMessage(orderListError));
  }, [orderListError]);
  useEffect(() => {
    if (orderDetailError) toast.error(errorMessage(orderDetailError));
  }, [orderDetailError]);

  useEffect(() => {
    const close = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setShowOptions(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const orderNumbers = useMemo(() => rowsOf(orderIdResponse), [orderIdResponse]);
  const filteredOrders = useMemo(() => {
    const term = String(orderNo || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!term) return orderNumbers.slice(0, 40);
    return orderNumbers.filter((row) =>
      String(row.order_number || "").toUpperCase().replace(/\s+/g, "").includes(term)
    ).slice(0, 40);
  }, [orderNo, orderNumbers]);

  const selectOrder = (row) => {
    const id = Number(row.crm_order_id);
    if (!id) return;
    if (id !== Number(selectedOrderId)) {
      setSelectedOrder(null);
      setSelectedOrderId(id);
      setQty({});
      setRemarks("");
      setSelectedLocation("Delhi");
    }
    setOrderNo(row.order_number || "");
    setShowOptions(false);
    setActiveOptionIndex(0);
  };

  const handleOrderSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex((index) => Math.min(index + 1, Math.max(filteredOrders.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      if (showOptions && filteredOrders[activeOptionIndex]) {
        event.preventDefault();
        selectOrder(filteredOrders[activeOptionIndex]);
      }
    } else if (event.key === "Escape") {
      setShowOptions(false);
    }
  };

  const focusNextQty = (index, direction = 1) => {
    const nextIndex = index + direction;
    if (nextIndex >= 0 && nextIndex < (selectedOrder?.items || []).length) {
      qtyInputRefs.current[nextIndex]?.focus();
      qtyInputRefs.current[nextIndex]?.select();
    } else if (direction > 0) {
      remarksRef.current?.focus();
    }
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

      localStorage.removeItem(storageKey);
      setQty({});
      setRemarks("");
      setSelectedOrder(null);
      setSelectedOrderId(null);
      setOrderNo("");
      setShowOptions(false);
      await queryClient.invalidateQueries({ queryKey: ["fgims", "dispatch-order-ids"] });
      await queryClient.invalidateQueries({ queryKey: ["fgims", "dispatch-timeline"] });
      queryClient.removeQueries({ queryKey: ["fgims", "pending-order", selectedOrder.crm_order_id] });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
     

      {orderListError && (
        <div className="mb-4">
          <ErrorState error={errorMessage(orderListError)} onRetry={() => refetchOrderIds()} />
        </div>
      )}

      {loading ? (
        <div className="rounded border border-slate-200 bg-white p-6">
          <Spinner label="Loading order numbers..." />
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
                    <th className="w-40 border-r border-slate-300 px-3 text-center py-2.5">
                      Category
                    </th>
                    <th className="border-r border-slate-300 px-3 py-2.5 text-center">
                      FG Name
                    </th>
                    <th className="w-24 border-r border-slate-300 px-2.5 py-2.5 text-center">
                      Pending
                    </th>
                    <th className="w-32 border-r border-slate-300 bg-blue-50/90 px-2.5 py-2.5 text-center text-blue-900">
                      Qty To Send
                    </th>
                    <th className="w-24 border-r border-slate-300 bg-rose-50/80 px-2.5 py-2.5 text-center text-rose-900">
                      Live Stock
                    </th>
                    <th className="w-24 bg-rose-50/80 px-2.5 py-2.5 text-center text-rose-900">
                      Original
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
                          <td className="border-r border-slate-200 px-2.5  text-center font-semibold text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>

                          <td className="border-r border-slate-200 px-3 text-center text-[11px] font-medium text-slate-600">
                            {item.category_name ||
                              item.category ||
                              "FG"}
                          </td>

                          <td className="border-r border-slate-200 px-3 text-center ">
                            <b className="block font-semibold text-slate-900">
                              {item.product_name}
                            </b>

                            {/* <span className="text-[10px] text-slate-400">
                              SKU #{item.product_id} · Dispatched:{" "}
                              {fmt(item.dispatched_quantity)}
                            </span> */}
                          </td>

                          <td className="border-r border-slate-200 px-2.5  text-center font-extrabold text-orange-700 tabular-nums">
                            {fmt(pending)}
                          </td>

                          <td className="border-r border-slate-200 bg-blue-50/30 py-0.5 ">
                            <input
                              ref={(node) => { qtyInputRefs.current[idx] = node; }}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={val}
                              onKeyDown={(event) => {
                                if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter") {
                                  event.preventDefault();
                                  focusNextQty(idx, event.key === "ArrowUp" ? -1 : 1);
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
                              className={`h-6 w-full  text-center text-xs font-extrabold tabular-nums outline-none transition ${
                                overPending
                                  ? "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20"
                                  : "border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-400"
                              }`}
                            />
                          </td>

                          <td
                            className={`border-r border-slate-200 bg-rose-50/40 px-2.5 text-center font-bold tabular-nums ${
                              lowStock
                                ? "text-rose-700"
                                : "text-slate-700"
                            }`}
                          >
                            {liveStock !== undefined
                              ? fmt(liveStock)
                              : "—"}
                          </td>

                          <td className="bg-rose-50/40 px-2.5 text-center font-medium text-slate-600 tabular-nums">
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

                <div className="relative px-2.5">
                  <div className="flex h-9 items-center gap-1 ">
                  

                    <input
                      ref={orderInputRef}
                      value={orderNo}
                      onFocus={() => { setShowOptions(true); setActiveOptionIndex(0); }}
                      onKeyDown={handleOrderSearchKeyDown}
                      onChange={(e) => {
                        setOrderNo(e.target.value);
                        setActiveOptionIndex(0);
                        setShowOptions(true);
                      }}
                      placeholder="Search order number only..."
                      className=" flex-1 bg-transparent text-xs font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                      autoComplete="off"
                    />

                    <button
                      type="button"
                      title="Refresh order numbers"
                      onClick={() => refetchOrderIds()}
                      disabled={refreshingOrders}
                      className="text-slate-500 hover:text-blue-700 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw size={13} className={refreshingOrders ? "animate-spin" : ""} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOptions((value) => !value)}
                      className="text-slate-500 hover:text-slate-800"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  {showOptions && (
                    <div className="absolute right-0 z-40 mt-1 max-h-72 w-72 overflow-y-auto rounded border border-slate-300 bg-white shadow-xl sm:w-57">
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
                              <b className="text-xs font-extrabold text-slate-900">
                                {order.order_number}
                              </b>
                            </div>
                            <span className="shrink-0 text-[10px] text-slate-400">Select</span>
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-center text-xs text-slate-500">
                          {refreshingOrders
                            ? "Refreshing order numbers..."
                            : "No matching order number found"}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {orderDetailLoading && <div className="px-3 py-2 text-[11px] font-semibold text-blue-700">Loading order...</div>}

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
                ref={remarksRef}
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
                orderDetailLoading ||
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
