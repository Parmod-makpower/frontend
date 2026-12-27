// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import { useAuth } from "../../context/AuthContext";
// import { useCachedProducts } from "../../hooks/useCachedProducts";
// import {
//   Truck,
//   RefreshCw,
//   CheckCircle2,
//   AlertTriangle,
//   ShieldCheck,
//   MapPin,
//   Search,
//   X,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import {
//   refreshFGIMS,
//   postFGIMS,
//   errorMessage,
//   rowsOf,
// } from "../api/fgImsApi";
// import {
//   todayISO,
//   fmt,
//   dateLabel,
// } from "../components/fgimsUtils";
// import {
//   Spinner,
//   ErrorState,
// } from "../components/FGIMSUI";

// const CRM_PREFIX = {
//   "Ankita Dhingra": "AD-AP",
//   "Prince Gupta": "PG-AP",
//   "Ajit Mishra": "AM-AP",
//   "Harish Sharma": "HS-AP",
//   "Simran Khanna": "SK-AP",
//   "Rahul Kumar": "RK-AP",
//   "Vivek Sharma": "VS-AP",
//   "Aarti Singh": "AS-AP",
//   "Kritika Jha": "KJ-AP",
// };

// const getDispatchOrderNumber = (order) => {
//   const id = order?.crm_order_id ?? order?.order_id;
//   const crmName = String(order?.crm_name || "").trim().toLowerCase();

//   const matched = Object.entries(CRM_PREFIX).find(
//     ([name]) => name.toLowerCase() === crmName
//   );

//   if (id && matched) {
//     return `${matched[1]}${id}`;
//   }

//   return (
//     order?.order_number ||
//     order?.dispatch_search_id ||
//     (id ? `CRM-AP${id}` : "")
//   );
// };

// const readDispatchDraft = (key) => {
//   try {
//     const value = localStorage.getItem(key);
//     return value ? JSON.parse(value) : null;
//   } catch {
//     return null;
//   }
// };

// export default function DispatchPage() {
//   const { user } = useAuth();
//   const queryClient = useQueryClient();

//   const userId = String(user?.user_id || "").trim().toUpperCase();
//   const userRole = String(user?.role || user?.user_type || "").toUpperCase();

//   const isAdminOrCrm =
//     userRole === "ADMIN" ||
//     userRole === "CRM" ||
//     !!user?.is_superuser;

//   const fixedLocation =
//     userId === "DIS0001"
//       ? "Delhi"
//       : userId === "DIS0002"
//         ? "Mumbai"
//         : "";

//   const locationOptions = isAdminOrCrm
//     ? ["Delhi", "Mumbai"]
//     : fixedLocation
//       ? [fixedLocation]
//       : [];

//   const storageKey = `fgims-dispatch-draft:${user?.id || user?.user_id || user?.username || "current"
//     }`;

//   const initialDraft = useMemo(
//     () => readDispatchDraft(storageKey),
//     [storageKey]
//   );

//   const { data: allProducts = [] } = useCachedProducts();

//   const productsById = useMemo(
//     () =>
//       new Map(
//         (Array.isArray(allProducts) ? allProducts : []).map(
//           (product) => [
//             String(product.product_id),
//             product,
//           ]
//         )
//       ),
//     [allProducts]
//   );

//   const [orderNo, setOrderNo] = useState(
//     initialDraft?.selectedOrder?.order_number || ""
//   );

//   const [selectedOrderId, setSelectedOrderId] = useState(
//     initialDraft?.selectedOrderId ||
//     initialDraft?.selectedOrder?.crm_order_id ||
//     null
//   );

//   const [selectedOrder, setSelectedOrder] = useState(
//     initialDraft?.selectedOrder || null
//   );

//   const [showOptions, setShowOptions] = useState(false);
//   const [activeOptionIndex, setActiveOptionIndex] = useState(0);

//   const [selectedLocation, setSelectedLocation] = useState(
//     fixedLocation ||
//     initialDraft?.selectedLocation ||
//     "Delhi"
//   );

//   const [date, setDate] = useState(
//     initialDraft?.date || todayISO()
//   );

//   const [remarks, setRemarks] = useState(
//     initialDraft?.remarks || ""
//   );

//   const [qty, setQty] = useState(
//     initialDraft?.qty || {}
//   );

//   const [saving, setSaving] = useState(false);

//   const dropdownRef = useRef(null);
//   const orderInputRef = useRef(null);
//   const qtyInputRefs = useRef([]);
//   const remarksRef = useRef(null);

//   const skipNextDraftSaveRef = useRef(false);
//   const suppressNextFocusOpenRef = useRef(false);

//   const {
//     data: orderIdResponse,
//     isLoading: loading,
//     isFetching: refreshingOrders,
//     error: orderListError,
//     refetch: refetchOrderIds,
//   } = useQuery({
//     queryKey: ["fgims", "dispatch-order-ids"],
//     queryFn: () =>
//       refreshFGIMS("pending", {
//         mode: "ids",
//       }),
//     staleTime: 5 * 60 * 1000,
//     refetchInterval: 5 * 60 * 1000,
//     refetchOnWindowFocus: false,
//     refetchOnReconnect: false,
//     placeholderData: (previousData) => previousData,
//   });

//   const {
//     data: selectedOrderResponse,
//     isLoading: orderDetailLoading,
//     error: orderDetailError,
//     isFetching: orderDetailFetching,
//   } = useQuery({
//     queryKey: [
//       "fgims",
//       "pending-order",
//       selectedOrderId,
//     ],
//     queryFn: () =>
//       refreshFGIMS("pending", {
//         mode: "detail",
//         order_id: selectedOrderId,
//       }),
//     enabled: Boolean(selectedOrderId),
//     staleTime: 5 * 60 * 1000,
//     refetchOnWindowFocus: false,
//     refetchOnReconnect: false,
//     retry: 1,
//   });

//   useEffect(() => {
//     if (
//       !selectedOrderId ||
//       orderDetailFetching ||
//       orderDetailError ||
//       !selectedOrderResponse ||
//       Number(selectedOrderResponse.crm_order_id) !==
//       Number(selectedOrderId)
//     ) {
//       return;
//     }

//     setSelectedOrder(selectedOrderResponse);

//     setRemarks(
//       (current) =>
//         current || selectedOrderResponse.remarks || ""
//     );

//     setOrderNo(
//       selectedOrderResponse.order_number ||
//       getDispatchOrderNumber(selectedOrderResponse)
//     );
//   }, [
//     selectedOrderResponse,
//     selectedOrderId,
//     orderDetailFetching,
//     orderDetailError,
//   ]);

//   useEffect(() => {
//     if (skipNextDraftSaveRef.current) {
//       skipNextDraftSaveRef.current = false;
//       localStorage.removeItem(storageKey);
//       return;
//     }

//     if (!selectedOrderId && !selectedOrder) {
//       localStorage.removeItem(storageKey);
//       return;
//     }

//     localStorage.setItem(
//       storageKey,
//       JSON.stringify({
//         selectedOrderId,
//         selectedOrder,
//         selectedLocation,
//         date,
//         remarks,
//         qty,
//       })
//     );
//   }, [
//     storageKey,
//     selectedOrderId,
//     selectedOrder,
//     selectedLocation,
//     date,
//     remarks,
//     qty,
//   ]);

//   useEffect(() => {
//     if (
//       fixedLocation &&
//       selectedLocation !== fixedLocation
//     ) {
//       setSelectedLocation(fixedLocation);
//     }
//   }, [fixedLocation, selectedLocation]);

//   useEffect(() => {
//     if (orderListError) {
//       toast.error(errorMessage(orderListError));
//     }
//   }, [orderListError]);

//   useEffect(() => {
//     if (orderDetailError) {
//       toast.error(errorMessage(orderDetailError));
//     }
//   }, [orderDetailError]);

//   useEffect(() => {
//     const close = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target)
//       ) {
//         setShowOptions(false);
//       }
//     };

//     document.addEventListener("mousedown", close);
//     return () =>
//       document.removeEventListener("mousedown", close);
//   }, []);

//   const orderNumbers = useMemo(
//     () => rowsOf(orderIdResponse),
//     [orderIdResponse]
//   );

//   const filteredOrders = useMemo(() => {
//     const term = String(orderNo || "")
//       .trim()
//       .toUpperCase()
//       .replace(/\s+/g, "");

//     if (!term) {
//       return orderNumbers.slice(0, 40);
//     }

//     return orderNumbers
//       .filter((row) =>
//         String(row.order_number || "")
//           .toUpperCase()
//           .replace(/\s+/g, "")
//           .includes(term)
//       )
//       .slice(0, 40);
//   }, [orderNo, orderNumbers]);

//   const clearSelectedOrderState = () => {
//     const prevId = selectedOrder?.crm_order_id ?? selectedOrderId;
//     setOrderNo("");
//     setSelectedOrder(null);
//     setSelectedOrderId(null);
//     setQty({});
//     setRemarks("");
//     setShowOptions(false);
//     setActiveOptionIndex(0);
//     localStorage.removeItem(storageKey);

//     if (prevId) {
//       queryClient.removeQueries({
//         queryKey: ["fgims", "pending-order", prevId],
//         exact: true,
//       });
//     }
//   };

//   const selectOrder = (row) => {
//     const id = Number(row.crm_order_id);
//     if (!id) return;

//     const prevId = selectedOrder?.crm_order_id ?? selectedOrderId;

//     if (id !== Number(selectedOrderId)) {
//       setSelectedOrder(null);
//       setSelectedOrderId(id);
//       setQty({});
//       setRemarks("");
//       setSelectedLocation(fixedLocation || "Delhi");

//       if (prevId) {
//         queryClient.removeQueries({
//           queryKey: ["fgims", "pending-order", prevId],
//           exact: true,
//         });
//       }
//     }

//     setOrderNo(row.order_number || "");
//     setShowOptions(false);
//     setActiveOptionIndex(0);
//     suppressNextFocusOpenRef.current = true;
//     orderInputRef.current?.blur();
//   };

//   const handleOrderSearchKeyDown = (event) => {
//     if (event.key === "ArrowDown") {
//       event.preventDefault();
//       setShowOptions(true);
//       setActiveOptionIndex((index) =>
//         Math.min(
//           index + 1,
//           Math.max(filteredOrders.length - 1, 0)
//         )
//       );
//     } else if (event.key === "ArrowUp") {
//       event.preventDefault();
//       setShowOptions(true);
//       setActiveOptionIndex((index) =>
//         Math.max(index - 1, 0)
//       );
//     } else if (event.key === "Enter") {
//       if (
//         showOptions &&
//         filteredOrders[activeOptionIndex]
//       ) {
//         event.preventDefault();
//         selectOrder(filteredOrders[activeOptionIndex]);
//       }
//     } else if (event.key === "Escape") {
//       setShowOptions(false);
//     }
//   };

//   const focusNextQty = (index, direction = 1) => {
//     const nextIndex = index + direction;

//     if (
//       nextIndex >= 0 &&
//       nextIndex < (selectedOrder?.items || []).length
//     ) {
//       qtyInputRefs.current[nextIndex]?.focus();
//       qtyInputRefs.current[nextIndex]?.select();
//     } else if (direction > 0) {
//       remarksRef.current?.focus();
//     }
//   };

//   const fillAllPending = () => {
//     if (!selectedOrder) return;

//     const next = {};
//     for (const item of selectedOrder.items || []) {
//       next[item.crm_order_item_id] = String(
//         item.pending_quantity ?? 0
//       );
//     }
//     setQty(next);
//   };

//   const validationState = useMemo(() => {
//     if (!selectedOrder) {
//       return {
//         status: "Select Order",
//         tone: "neutral",
//         message: "Choose an Order No. from the right panel",
//       };
//     }

//     let totalSending = 0;

//     for (const item of selectedOrder.items || []) {
//       const raw = qty[item.crm_order_item_id];
//       if (raw === undefined || raw === "") continue;

//       const num = Number(raw);
//       if (!Number.isInteger(num) || num < 0) {
//         return {
//           status: "Error Found",
//           tone: "danger",
//           message: `Invalid qty for ${item.product_name}`,
//         };
//       }

//       totalSending += num;
//     }

//     if (totalSending === 0) {
//       return {
//         status: "Enter Qty",
//         tone: "warning",
//         message: "Enter Qty To Send in the sheet rows",
//       };
//     }

//     return {
//       status: "Ready to Submit",
//       tone: "success",
//       message: `${fmt(totalSending)} units ready for dispatch`,
//     };
//   }, [selectedOrder, qty]);

//   const totalSending = useMemo(() => {
//     if (!selectedOrder) return 0;

//     return (selectedOrder.items || []).reduce(
//       (sum, item) =>
//         sum +
//         Math.max(
//           0,
//           Number(qty[item.crm_order_item_id] || 0)
//         ),
//       0
//     );
//   }, [selectedOrder, qty]);

//   const totalPending = useMemo(() => {
//     if (!selectedOrder) return 0;

//     return (selectedOrder.items || []).reduce(
//       (sum, item) =>
//         sum + Number(item.pending_quantity || 0),
//       0
//     );
//   }, [selectedOrder]);

//   const dispatch = async () => {
//     if (!selectedOrder) {
//       toast.error("Select a pending CRM verified order first");
//       return;
//     }

//     if (!selectedLocation) {
//       toast.error("Please select dispatch location");
//       return;
//     }

//     if (validationState.tone === "danger") {
//       toast.error(validationState.message);
//       return;
//     }

//     const items = (selectedOrder.items || [])
//       .map((item) => ({
//         crm_order_item_id: item.crm_order_item_id,
//         quantity: Number(qty[item.crm_order_item_id] ?? 0),
//       }))
//       .filter((item) => item.quantity > 0);

//     if (!items.length) {
//       toast.error("Enter quantity for at least one item");
//       return;
//     }

//     setSaving(true);

//     try {
//       const saved = await postFGIMS("createDispatch", {
//         crm_order_id: selectedOrder.crm_order_id,
//         dispatch_date: date,
//         location: selectedLocation,
//         remarks,
//         items,
//       });

//       if (saved?.sheet_sync_error) {
//         toast.error(
//           `Dispatch saved, but Main FG sheet sync failed: ${saved.sheet_sync_error}`
//         );
//       } else {
//         toast.success(
//           "Dispatch saved and Main FG sheet sync completed"
//         );
//       }

//       skipNextDraftSaveRef.current = true;
//       localStorage.removeItem(storageKey);

//       setQty({});
//       setRemarks("");
//       setSelectedOrder(null);
//       setSelectedOrderId(null);
//       setOrderNo("");
//       setShowOptions(false);
//       setActiveOptionIndex(0);

//       queryClient.removeQueries({
//         queryKey: [
//           "fgims",
//           "pending-order",
//           selectedOrder.crm_order_id,
//         ],
//         exact: true,
//       });

//       await queryClient.invalidateQueries({
//         queryKey: ["fgims", "dispatch-order-ids"],
//         exact: true,
//         refetchType: "active",
//       });
//     } catch (e) {
//       toast.error(errorMessage(e));
//     } finally {
//       setSaving(false);
//     }
//   };

//   const emptyRowCount = Math.max(15);

//   return (
//     <div className="space-y-2.5 p-2 sm:p-0 pb-20">
//       {orderListError && (
//         <ErrorState
//           error={errorMessage(orderListError)}
//           onRetry={() => refetchOrderIds()}
//         />
//       )}

//       {loading ? (
//         <div className="rounded-[2px] border-[1.5px] border-[#64748b] bg-white p-6">
//           <Spinner label="Loading order numbers..." />
//         </div>
//       ) : (
//         <div className="grid min-w-0 items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_345px]">
//           {/* LEFT: DISPATCH SHEET */}
//           <section className="overflow-hidden rounded-[2px] border-[1.5px] border-[#64748b] bg-white shadow-2xs">
//             {/* Toolbar Header */}
//             <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#64748b] bg-[#e2e8f0] px-3 py-1.5">
//               <div className="flex flex-wrap items-center gap-2">
//                 <div className="flex h-6 w-6 items-center justify-center rounded bg-black text-white">
//                   <Truck size={13} />
//                 </div>

//                 <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
//                   Dispatch Sheet
//                 </h2>

//                 <span className="inline-flex h-6 items-center rounded-[2px] border border-[#94a3b8] bg-white px-2 text-[10px] font-bold text-[#0b57d0] tabular-nums">
//                   Sending: {fmt(totalSending)} / {fmt(totalPending)}
//                 </span>
//               </div>

//               {selectedOrder && (
//                 <div className="flex items-center gap-1.5">
//                   <button
//                     type="button"
//                     onClick={fillAllPending}
//                     className="inline-flex h-7 items-center gap-1 rounded-[2px] border border-[#059669] bg-[#ecfdf5] px-2.5 text-[10px] font-bold text-[#065f46] transition hover:bg-[#059669] hover:text-white cursor-pointer"
//                   >
//                     <CheckCircle2 size={12} />
//                     Fill All Pending
//                   </button>

//                   {totalSending > 0 && (
//                     <button
//                       type="button"
//                       onClick={() => setQty({})}
//                       className="inline-flex h-7 items-center rounded-[2px] border border-[#64748b] bg-white px-2.5 text-[10px] font-bold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
//                     >
//                       Clear Qty
//                     </button>
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* Fixed-Height Scrollable Table Rows */}
//             <div className="max-h-[75vh] w-full overflow-auto select-none">
//               <table className="w-full min-w-[680px] border-collapse text-[11.5px]">
//                 <thead className="sticky top-0 z-20 bg-[#e6ecf2] text-[10px] font-bold uppercase tracking-wide text-slate-700">
//                   <tr className="h-7 text-center">
//                     <th className="w-11 border border-[#94a3b8] bg-[#dde4ec] px-1.5">
//                       S.No
//                     </th>
//                     <th className="w-32 border border-[#94a3b8] px-2 text-center">
//                       Category
//                     </th>
//                     <th className="min-w-[190px] border border-[#94a3b8] px-2.5 text-center">
//                       FG Name
//                     </th>
//                     <th className="w-24 border border-[#94a3b8] bg-[#fef3c7] px-1.5 text-[#92400e]">
//                       Pending
//                     </th>
//                     <th className="w-28 border border-[#94a3b8] bg-[#dbeafe] px-1.5 text-[#1e40af]">
//                       Qty To Send
//                     </th>
//                     <th className="w-24 border border-[#94a3b8] bg-[#ffe4e6] px-1.5 text-[#9f1239]">
//                       Live Stock
//                     </th>
//                     <th className="w-24 border border-[#94a3b8] bg-[#e2e8f0] px-1.5">
//                       Original
//                     </th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {selectedOrder ? (
//                     (selectedOrder.items || []).map((item, idx) => {
//                       const val =
//                         qty[item.crm_order_item_id] ?? "";
//                       const numVal = Number(val || 0);
//                       const pending = Number(
//                         item.pending_quantity || 0
//                       );

//                       const productId =
//                         item.product_id ??
//                         item.product ??
//                         item.productId;

//                       const cachedProduct =
//                         productsById.get(String(productId)) ||
//                         (allProducts || []).find(
//                           (product) =>
//                             String(product.product_name || "")
//                               .trim()
//                               .toLowerCase() ===
//                             String(item.product_name || "")
//                               .trim()
//                               .toLowerCase()
//                         );

//                       const category =
//                         cachedProduct?.sub_category ||
//                         item.sub_category ||
//                         "—";

//                       const liveStockValue =
//                         selectedLocation === "Mumbai"
//                           ? cachedProduct?.mumbai_stock
//                           : cachedProduct?.virtual_stock;

//                       const liveStock =
//                         liveStockValue === null ||
//                           liveStockValue === undefined ||
//                           liveStockValue === ""
//                           ? undefined
//                           : Number(liveStockValue);

//                       const overPending =
//                         val !== "" && numVal > pending;

//                       const lowStock =
//                         liveStock !== undefined &&
//                         numVal > liveStock;

//                       return (
//                         <tr
//                           key={item.crm_order_item_id}
//                           className={`h-[28px] text-center ${overPending
//                               ? "bg-[#fff1f2]"
//                               : numVal > 0
//                                 ? "bg-[#ecfdf5]/70"
//                                 : "bg-white hover:bg-[#eff6ff]/70"
//                             }`}
//                         >
//                           <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 font-semibold text-slate-600 tabular-nums">
//                             {idx + 1}
//                           </td>

//                           <td className="border border-[#94a3b8] px-2 text-center text-[11px] text-slate-700 truncate max-w-[130px]">
//                             {category}
//                           </td>

//                           <td className="border border-[#94a3b8] px-2.5 text-center font-medium text-slate-900 truncate max-w-[260px]">
//                             {item.product_name}
//                           </td>

//                           <td className="border border-[#94a3b8] bg-[#fffbeb] px-1.5 font-bold text-[#92400e] tabular-nums">
//                             {fmt(pending)}
//                           </td>

//                           <td className="border border-[#94a3b8] bg-[#eff6ff]/60 p-0">
//                             <input
//                               ref={(node) => {
//                                 qtyInputRefs.current[idx] = node;
//                               }}
//                               type="text"
//                               inputMode="numeric"
//                               pattern="[0-9]*"
//                               value={val}
//                               onKeyDown={(event) => {
//                                 if (
//                                   event.key === "ArrowDown" ||
//                                   event.key === "ArrowUp" ||
//                                   event.key === "Enter"
//                                 ) {
//                                   event.preventDefault();
//                                   focusNextQty(
//                                     idx,
//                                     event.key === "ArrowUp"
//                                       ? -1
//                                       : 1
//                                   );
//                                 }
//                               }}
//                               onChange={(e) =>
//                                 setQty((current) => ({
//                                   ...current,
//                                   [item.crm_order_item_id]:
//                                     e.target.value.replace(
//                                       /[^0-9]/g,
//                                       ""
//                                     ),
//                                 }))
//                               }
//                               placeholder="0"
//                               className={`h-full min-h-[27px] w-full rounded-none border-0 text-center text-[11.5px] font-bold tabular-nums outline-none ${overPending
//                                   ? "bg-[#ffe4e6] text-[#be123c] ring-2 ring-inset ring-[#e11d48]"
//                                   : "bg-transparent text-slate-900 focus:bg-[#d3e3fd]/60 focus:ring-2 focus:ring-inset focus:ring-[#1a73e8]"
//                                 }`}
//                             />
//                           </td>

//                           <td
//                             className={`border border-[#94a3b8] bg-[#fff1f2]/60 px-1.5 font-semibold tabular-nums ${lowStock
//                                 ? "text-[#be123c]"
//                                 : "text-slate-700"
//                               }`}
//                           >
//                             {liveStock !== undefined &&
//                               Number.isFinite(liveStock)
//                               ? fmt(liveStock)
//                               : "—"}
//                           </td>

//                           <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 font-medium text-slate-700 tabular-nums">
//                             {fmt(item.order_quantity)}
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : (
//                     Array.from({ length: emptyRowCount }).map((_, idx) => (
//                       <tr key={idx} className="h-[28px] bg-white text-center">
//                         <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 text-[10.5px] text-slate-400">
//                           {idx + 1}
//                         </td>
//                         <td className="border border-[#94a3b8] px-2 text-slate-300">
//                           —
//                         </td>
//                         <td className="border border-[#94a3b8] px-2.5 text-left text-[11px] text-slate-400">
//                           {idx === 0
//                             ? "Select an Order No. from the right panel to load items..."
//                             : ""}
//                         </td>
//                         <td className="border border-[#94a3b8] bg-[#fffbeb]/50 px-1.5" />
//                         <td className="border border-[#94a3b8] bg-[#eff6ff]/40 px-1.5" />
//                         <td className="border border-[#94a3b8] bg-[#fff1f2]/40 px-1.5" />
//                         <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5" />
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Compact Table Footer */}
//             <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#94a3b8] bg-[#e6ecf2] px-3 py-1.5 text-[10.5px] text-slate-700">
//               <span>
//                 Tip: Use ↑ ↓ or Enter to move quickly between qty rows
//               </span>
//               <span className="font-bold text-slate-900 tabular-nums">
//                 {(selectedOrder?.items || []).length} items · Sending{" "}
//                 {fmt(totalSending)}
//               </span>
//             </div>

//             {/* Shortcuts Strip */}
//             <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-[#f8fafc] px-3 py-1 text-[9.5px] text-slate-600">
//               <span>{validationState.message}</span>
//               <span>Clearing Order No. resets active draft</span>
//             </div>
//           </section>

//           {/* RIGHT: ORDER CONTROL PANEL */}
//           <aside className="space-y-2.5 rounded-[2px] border-[1.5px] border-[#64748b] bg-white p-2.5 shadow-2xs lg:sticky lg:top-20">
//             {/* Status Bar */}
//             <div className="flex items-center justify-between rounded-[2px] border border-[#94a3b8] bg-[#e6ecf2] px-2.5 py-1.5">
//               <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
//                 Status
//               </span>

//               <span
//                 className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] font-bold ${validationState.tone === "success"
//                     ? "border-[#059669] bg-[#ecfdf5] text-[#065f46]"
//                     : validationState.tone === "danger"
//                       ? "border-[#e11d48] bg-[#fff1f2] text-[#9f1239]"
//                       : validationState.tone === "warning"
//                         ? "border-amber-500 bg-[#fef3c7] text-[#92400e]"
//                         : "border-[#94a3b8] bg-white text-slate-700"
//                   }`}
//               >
//                 {validationState.tone === "success" ? (
//                   <ShieldCheck size={12} />
//                 ) : validationState.tone === "danger" ? (
//                   <AlertTriangle size={12} />
//                 ) : null}

//                 {validationState.status}
//               </span>
//             </div>

//             {/* Form Fields */}
//             <div className="divide-y divide-[#94a3b8] rounded-[2px] border border-[#94a3b8]">
//               {/* Order Search */}
//               <div
//                 className="grid grid-cols-[100px_1fr] items-center"
//                 ref={dropdownRef}
//               >
//                 <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
//                   Order No.
//                 </div>

//                 <div className="relative bg-white px-2">
//                   <div className="flex h-[32px] items-center gap-1.5">
//                     <Search size={12} className="shrink-0 text-slate-500" />

//                     <input
//                       ref={orderInputRef}
//                       value={orderNo}
//                       onFocus={() => {
//                         if (suppressNextFocusOpenRef.current) {
//                           suppressNextFocusOpenRef.current = false;
//                           return;
//                         }
//                         setShowOptions(true);
//                         setActiveOptionIndex(0);
//                       }}
//                       onKeyDown={handleOrderSearchKeyDown}
//                       onChange={(e) => {
//                         const nextVal = e.target.value;
//                         if (!nextVal.trim()) {
//                           clearSelectedOrderState();
//                           return;
//                         }
//                         setOrderNo(nextVal);
//                         setActiveOptionIndex(0);
//                         setShowOptions(true);
//                       }}
//                       placeholder="Search order no..."
//                       className="min-w-0 flex-1 bg-transparent text-[11.5px] font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
//                       autoComplete="off"
//                     />

//                     {orderNo && (
//                       <button
//                         type="button"
//                         title="Clear order"
//                         onMouseDown={(e) => e.preventDefault()}
//                         onClick={clearSelectedOrderState}
//                         className="shrink-0 rounded-[2px] p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
//                       >
//                         <X size={12} />
//                       </button>
//                     )}

//                     <button
//                       type="button"
//                       title="Refresh order numbers"
//                       onMouseDown={(e) => e.preventDefault()}
//                       onClick={() => refetchOrderIds()}
//                       disabled={refreshingOrders}
//                       className="shrink-0 rounded-[2px] p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0b57d0] disabled:opacity-50 cursor-pointer"
//                     >
//                       <RefreshCw
//                         size={12}
//                         className={
//                           refreshingOrders ? "animate-spin" : ""
//                         }
//                       />
//                     </button>
//                   </div>

//                   {showOptions && (
//                     <div className="absolute left-0 right-0 z-50 mt-0.5 max-h-60 overflow-y-auto rounded-[2px] border border-[#64748b] bg-white shadow-xl">
//                       {filteredOrders.length ? (
//                         filteredOrders.map((order, optionIndex) => (
//                           <button
//                             type="button"
//                             key={order.crm_order_id}
//                             role="option"
//                             aria-selected={
//                               optionIndex === activeOptionIndex
//                             }
//                             onMouseDown={(e) => e.preventDefault()}
//                             onMouseEnter={() =>
//                               setActiveOptionIndex(optionIndex)
//                             }
//                             onClick={() => selectOrder(order)}
//                             className={`flex w-full items-center justify-between gap-2 border-b border-slate-200 px-2.5 py-1.5 text-left last:border-0 ${optionIndex === activeOptionIndex
//                                 ? "bg-[#d3e3fd] text-[#0b57d0]"
//                                 : "hover:bg-slate-50"
//                               }`}
//                           >
//                             <b className="truncate text-[11.5px] font-bold text-slate-900">
//                               {order.order_number}
//                             </b>

//                             <span className="shrink-0 text-[10px] text-slate-500">
//                               Select
//                             </span>
//                           </button>
//                         ))
//                       ) : (
//                         <div className="p-2.5 text-center text-[11px] text-slate-500">
//                           {refreshingOrders
//                             ? "Refreshing order numbers..."
//                             : "No matching order number found"}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {orderDetailLoading && (
//                 <div className="bg-[#eff6ff] px-2.5 py-1 text-[10.5px] font-semibold text-[#0b57d0]">
//                   Loading order...
//                 </div>
//               )}

//               {/* Order Date */}
//               <div className="grid grid-cols-[100px_1fr] items-center">
//                 <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
//                   Order Date
//                 </div>

//                 <div className="bg-[#f8fafc] px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700">
//                   {selectedOrder
//                     ? dateLabel(selectedOrder.verified_at)
//                     : "—"}
//                 </div>
//               </div>

//               {/* Dispatch Date */}
//               <div className="grid grid-cols-[100px_1fr] items-center">
//                 <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
//                   Dispatch Date
//                 </div>

//                 <input
//                   type="date"
//                   value={date}
//                   onChange={(e) => setDate(e.target.value)}
//                   className="h-[32px] w-full bg-white px-2.5 text-[11.5px] font-semibold text-slate-900 outline-none focus:bg-[#eff6ff]"
//                 />
//               </div>

//               {/* Party Name */}
//               <div className="grid grid-cols-[100px_1fr] items-center">
//                 <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
//                   Party Name
//                 </div>

//                 <div
//                   className="truncate bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-slate-900"
//                   title={selectedOrder?.party_name}
//                 >
//                   {selectedOrder?.party_name || "—"}
//                 </div>
//               </div>

//               {/* Location */}
//               <div className="grid grid-cols-[100px_1fr] items-center">
//                 <div className="flex h-full items-center gap-1 border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
//                   <MapPin size={11} className="text-slate-600" />
//                   Location
//                 </div>

//                 <select
//                   value={selectedLocation}
//                   onChange={(e) =>
//                     setSelectedLocation(e.target.value)
//                   }
//                   className="h-[32px] w-full bg-white px-2.5 text-[11.5px] font-semibold text-slate-900 outline-none disabled:bg-[#f8fafc] disabled:text-slate-400"
//                   disabled={!selectedOrder}
//                 >
//                   <option value="">Select Location</option>
//                   {(selectedOrder?.location_options?.length
//                     ? selectedOrder.location_options
//                     : locationOptions
//                   ).map((location) => (
//                     <option key={location} value={location}>
//                       {location}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Remarks */}
//             <div className="overflow-hidden rounded-[2px] border border-[#94a3b8]">
//               <div className="border-b border-[#94a3b8] bg-[#e6ecf2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
//                 Remarks By CRM
//               </div>

//               <textarea
//                 ref={remarksRef}
//                 rows={3}
//                 value={remarks}
//                 readOnly
//                 tabIndex={-1}
//                 placeholder="Enter dispatch remarks, transport or challan details..."
//                 className="w-full resize-none cursor-not-allowed pointer-events-none bg-white p-2 text-[11.5px] text-slate-900 outline-none placeholder:text-slate-400"
//               />
//             </div>

//             {/* Submit Button */}
//             <button
//               type="button"
//               onClick={dispatch}
//               disabled={
//                 saving ||
//                 orderDetailLoading ||
//                 !selectedOrder ||
//                 !selectedLocation ||
//                 validationState.tone === "danger"
//               }
//               className="flex h-[34px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#1a73e8] px-4 text-[11.5px] font-bold tracking-wide text-white transition hover:bg-[#1557b0] active:bg-[#12468e] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 cursor-pointer"
//             >
//               <Truck size={14} />
//               {saving
//                 ? "Submitting Dispatch..."
//                 : "Submit Dispatch"}
//             </button>
//           </aside>
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import {
  Truck,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {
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
  Spinner,
  ErrorState,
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

  const userId = String(user?.user_id || "").trim().toUpperCase();
  const userRole = String(user?.role || user?.user_type || "").toUpperCase();

  const isAdminOrCrm =
    userRole === "ADMIN" ||
    userRole === "CRM" ||
    !!user?.is_superuser;

  const fixedLocation =
    userId === "DIS0001"
      ? "Delhi"
      : userId === "DIS0002"
        ? "Mumbai"
        : "";

  const locationOptions = isAdminOrCrm
    ? ["Delhi", "Mumbai"]
    : fixedLocation
      ? [fixedLocation]
      : [];

  const storageKey = `fgims-dispatch-draft:${user?.id || user?.user_id || user?.username || "current"
    }`;

  const initialDraft = useMemo(
    () => readDispatchDraft(storageKey),
    [storageKey]
  );

  const { data: allProducts = [] } = useCachedProducts();

  const productsById = useMemo(
    () =>
      new Map(
        (Array.isArray(allProducts) ? allProducts : []).map(
          (product) => [
            String(product.product_id),
            product,
          ]
        )
      ),
    [allProducts]
  );
 const [selectedOrder, setSelectedOrder] = useState(
    initialDraft?.selectedOrder || null
  );
  // Keep Dispatch rows in the same Category -> Product Name order as CRM Verified Details.
  const dispatchItems = useMemo(() => {
    if (!selectedOrder?.items?.length) return [];

    const products = Array.isArray(allProducts) ? allProducts : [];

    return selectedOrder.items
      .map((item) => {
        const productId =
          item.product_id ??
          item.product ??
          item.productId;

        const cachedProduct =
          productsById.get(String(productId)) ||
          products.find(
            (product) =>
              String(product.product_name || "").trim().toLowerCase() ===
              String(item.product_name || "").trim().toLowerCase()
          );

        return {
          ...item,
          sub_category:
            cachedProduct?.sub_category ||
            item.sub_category ||
            "—",
        };
      })
      .sort((a, b) => {
        const categoryCompare = String(a.sub_category || "").localeCompare(
          String(b.sub_category || "")
        );

        if (categoryCompare !== 0) return categoryCompare;

        return String(a.product_name || "").localeCompare(
          String(b.product_name || "")
        );
      });
  }, [selectedOrder?.items, productsById, allProducts]);

  const [orderNo, setOrderNo] = useState(
    initialDraft?.selectedOrder?.order_number || ""
  );

  const [selectedOrderId, setSelectedOrderId] = useState(
    initialDraft?.selectedOrderId ||
    initialDraft?.selectedOrder?.crm_order_id ||
    null
  );


  const [showOptions, setShowOptions] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);

  const [selectedLocation, setSelectedLocation] = useState(
    fixedLocation ||
    initialDraft?.selectedLocation ||
    "Delhi"
  );

  const [date, setDate] = useState(
    initialDraft?.date || todayISO()
  );

  const [remarks, setRemarks] = useState(
    initialDraft?.remarks || ""
  );

  const [qty, setQty] = useState(
    initialDraft?.qty || {}
  );

  const [saving, setSaving] = useState(false);

  const dropdownRef = useRef(null);
  const orderInputRef = useRef(null);
  const qtyInputRefs = useRef([]);
  const remarksRef = useRef(null);

  const skipNextDraftSaveRef = useRef(false);
  const suppressNextFocusOpenRef = useRef(false);

  const {
    data: orderIdResponse,
    isLoading: loading,
    isFetching: refreshingOrders,
    error: orderListError,
    refetch: refetchOrderIds,
  } = useQuery({
    queryKey: ["fgims", "dispatch-order-ids"],
    queryFn: () =>
      refreshFGIMS("pending", {
        mode: "ids",
      }),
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
    queryKey: [
      "fgims",
      "pending-order",
      selectedOrderId,
    ],
    queryFn: () =>
      refreshFGIMS("pending", {
        mode: "detail",
        order_id: selectedOrderId,
      }),
    enabled: Boolean(selectedOrderId),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  useEffect(() => {
    if (
      !selectedOrderId ||
      orderDetailFetching ||
      orderDetailError ||
      !selectedOrderResponse ||
      Number(selectedOrderResponse.crm_order_id) !==
      Number(selectedOrderId)
    ) {
      return;
    }

    setSelectedOrder(selectedOrderResponse);

    setRemarks(
      (current) =>
        current || selectedOrderResponse.remarks || ""
    );

    setOrderNo(
      selectedOrderResponse.order_number ||
      getDispatchOrderNumber(selectedOrderResponse)
    );
  }, [
    selectedOrderResponse,
    selectedOrderId,
    orderDetailFetching,
    orderDetailError,
  ]);

  useEffect(() => {
    if (skipNextDraftSaveRef.current) {
      skipNextDraftSaveRef.current = false;
      localStorage.removeItem(storageKey);
      return;
    }

    if (!selectedOrderId && !selectedOrder) {
      localStorage.removeItem(storageKey);
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify({
        selectedOrderId,
        selectedOrder,
        selectedLocation,
        date,
        remarks,
        qty,
      })
    );
  }, [
    storageKey,
    selectedOrderId,
    selectedOrder,
    selectedLocation,
    date,
    remarks,
    qty,
  ]);

  useEffect(() => {
    if (
      fixedLocation &&
      selectedLocation !== fixedLocation
    ) {
      setSelectedLocation(fixedLocation);
    }
  }, [fixedLocation, selectedLocation]);

  useEffect(() => {
    if (orderListError) {
      toast.error(errorMessage(orderListError));
    }
  }, [orderListError]);

  useEffect(() => {
    if (orderDetailError) {
      toast.error(errorMessage(orderDetailError));
    }
  }, [orderDetailError]);

  useEffect(() => {
    const close = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener("mousedown", close);
    return () =>
      document.removeEventListener("mousedown", close);
  }, []);

  const orderNumbers = useMemo(
    () => rowsOf(orderIdResponse),
    [orderIdResponse]
  );

  const filteredOrders = useMemo(() => {
    const term = String(orderNo || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    if (!term) {
      return orderNumbers.slice(0, 40);
    }

    return orderNumbers
      .filter((row) =>
        String(row.order_number || "")
          .toUpperCase()
          .replace(/\s+/g, "")
          .includes(term)
      )
      .slice(0, 40);
  }, [orderNo, orderNumbers]);

  const clearSelectedOrderState = () => {
    const prevId = selectedOrder?.crm_order_id ?? selectedOrderId;
    setOrderNo("");
    setSelectedOrder(null);
    setSelectedOrderId(null);
    setQty({});
    setRemarks("");
    setShowOptions(false);
    setActiveOptionIndex(0);
    localStorage.removeItem(storageKey);

    if (prevId) {
      queryClient.removeQueries({
        queryKey: ["fgims", "pending-order", prevId],
        exact: true,
      });
    }
  };

  const selectOrder = (row) => {
    const id = Number(row.crm_order_id);
    if (!id) return;

    const prevId = selectedOrder?.crm_order_id ?? selectedOrderId;

    if (id !== Number(selectedOrderId)) {
      setSelectedOrder(null);
      setSelectedOrderId(id);
      setQty({});
      setRemarks("");
      setSelectedLocation(fixedLocation || "Delhi");

      if (prevId) {
        queryClient.removeQueries({
          queryKey: ["fgims", "pending-order", prevId],
          exact: true,
        });
      }
    }

    setOrderNo(row.order_number || "");
    setShowOptions(false);
    setActiveOptionIndex(0);
    suppressNextFocusOpenRef.current = true;
    orderInputRef.current?.blur();
  };

  const handleOrderSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex((index) =>
        Math.min(
          index + 1,
          Math.max(filteredOrders.length - 1, 0)
        )
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setShowOptions(true);
      setActiveOptionIndex((index) =>
        Math.max(index - 1, 0)
      );
    } else if (event.key === "Enter") {
      if (
        showOptions &&
        filteredOrders[activeOptionIndex]
      ) {
        event.preventDefault();
        selectOrder(filteredOrders[activeOptionIndex]);
      }
    } else if (event.key === "Escape") {
      setShowOptions(false);
    }
  };

  const focusNextQty = (index, direction = 1) => {
    const nextIndex = index + direction;

    if (
      nextIndex >= 0 &&
      nextIndex < dispatchItems.length
    ) {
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
      toast.error("Select a pending CRM verified order first");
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
        quantity: Number(qty[item.crm_order_item_id] ?? 0),
      }))
      .filter((item) => item.quantity > 0);

    if (!items.length) {
      toast.error("Enter quantity for at least one item");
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

      skipNextDraftSaveRef.current = true;
      localStorage.removeItem(storageKey);

      setQty({});
      setRemarks("");
      setSelectedOrder(null);
      setSelectedOrderId(null);
      setOrderNo("");
      setShowOptions(false);
      setActiveOptionIndex(0);

      queryClient.removeQueries({
        queryKey: [
          "fgims",
          "pending-order",
          selectedOrder.crm_order_id,
        ],
        exact: true,
      });

      await queryClient.invalidateQueries({
        queryKey: ["fgims", "dispatch-order-ids"],
        exact: true,
        refetchType: "active",
      });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const emptyRowCount = Math.max(15);

  return (
    <div className="space-y-2.5 p-2 sm:p-0 pb-20">
      {orderListError && (
        <ErrorState
          error={errorMessage(orderListError)}
          onRetry={() => refetchOrderIds()}
        />
      )}

      {loading ? (
        <div className="rounded-[2px] border-[1.5px] border-[#64748b] bg-white p-6">
          <Spinner label="Loading order numbers..." />
        </div>
      ) : (
        <div className="grid min-w-0 items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_345px]">
          {/* LEFT: DISPATCH SHEET */}
          <section className="overflow-hidden rounded-[2px] border-[1.5px] border-[#64748b] bg-white shadow-2xs">
            {/* Toolbar Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#64748b] bg-[#e2e8f0] px-3 py-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-black text-white">
                  <Truck size={13} />
                </div>

                <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
                  Dispatch Sheet
                </h2>

                <span className="inline-flex h-6 items-center rounded-[2px] border border-[#94a3b8] bg-white px-2 text-[10px] font-bold text-[#0b57d0] tabular-nums">
                  Sending: {fmt(totalSending)} / {fmt(totalPending)}
                </span>
              </div>

              {selectedOrder && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={fillAllPending}
                    className="inline-flex h-7 items-center gap-1 rounded-[2px] border border-[#059669] bg-[#ecfdf5] px-2.5 text-[10px] font-bold text-[#065f46] transition hover:bg-[#059669] hover:text-white cursor-pointer"
                  >
                    <CheckCircle2 size={12} />
                    Fill All Pending
                  </button>

                  {totalSending > 0 && (
                    <button
                      type="button"
                      onClick={() => setQty({})}
                      className="inline-flex h-7 items-center rounded-[2px] border border-[#64748b] bg-white px-2.5 text-[10px] font-bold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
                    >
                      Clear Qty
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Fixed-Height Scrollable Table Rows */}
            <div className="max-h-[75vh] w-full overflow-auto select-none">
              <table className="w-full min-w-[680px] border-collapse text-[11.5px]">
                <thead className="sticky top-0 z-20 bg-[#e6ecf2] text-[10px] font-bold uppercase tracking-wide text-slate-700">
                  <tr className="h-7 text-center">
                    <th className="w-11 border border-[#94a3b8] bg-[#dde4ec] px-1.5">
                      S.No
                    </th>
                    <th className="w-32 border border-[#94a3b8] px-2 text-center">
                      Category
                    </th>
                    <th className="min-w-[190px] border border-[#94a3b8] px-2.5 text-center">
                      FG Name
                    </th>
                    <th className="w-24 border border-[#94a3b8] bg-[#fef3c7] px-1.5 text-[#92400e]">
                      Pending
                    </th>
                    <th className="w-28 border border-[#94a3b8] bg-[#dbeafe] px-1.5 text-[#1e40af]">
                      Qty To Send
                    </th>
                    <th className="w-24 border border-[#94a3b8] bg-[#ffe4e6] px-1.5 text-[#9f1239]">
                      Live Stock
                    </th>
                    <th className="w-24 border border-[#94a3b8] bg-[#e2e8f0] px-1.5">
                      Original
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {selectedOrder ? (
                    dispatchItems.map((item, idx) => {
                      const val =
                        qty[item.crm_order_item_id] ?? "";
                      const numVal = Number(val || 0);
                      const pending = Number(
                        item.pending_quantity || 0
                      );

                      const productId =
                        item.product_id ??
                        item.product ??
                        item.productId;

                      const cachedProduct =
                        productsById.get(String(productId)) ||
                        (allProducts || []).find(
                          (product) =>
                            String(product.product_name || "")
                              .trim()
                              .toLowerCase() ===
                            String(item.product_name || "")
                              .trim()
                              .toLowerCase()
                        );

                      const category =
                        cachedProduct?.sub_category ||
                        item.sub_category ||
                        "—";

                      const liveStockValue =
                        selectedLocation === "Mumbai"
                          ? cachedProduct?.mumbai_stock
                          : cachedProduct?.virtual_stock;

                      const liveStock =
                        liveStockValue === null ||
                          liveStockValue === undefined ||
                          liveStockValue === ""
                          ? undefined
                          : Number(liveStockValue);

                      const overPending =
                        val !== "" && numVal > pending;

                      const lowStock =
                        liveStock !== undefined &&
                        numVal > liveStock;

                      return (
                        <tr
                          key={item.crm_order_item_id}
                          className={`h-[28px] text-center ${overPending
                              ? "bg-[#fff1f2]"
                              : numVal > 0
                                ? "bg-[#ecfdf5]/70"
                                : "bg-white hover:bg-[#eff6ff]/70"
                            }`}
                        >
                          <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 font-semibold text-slate-600 tabular-nums">
                            {idx + 1}
                          </td>

                          <td className="border border-[#94a3b8] px-2 text-center text-[11px] text-slate-700 truncate max-w-[130px]">
                            {category}
                          </td>

                          <td className="border border-[#94a3b8] px-2.5 text-center font-medium text-slate-900 truncate max-w-[260px]">
                            {item.product_name}
                          </td>

                          <td className="border border-[#94a3b8] bg-[#fffbeb] px-1.5 font-bold text-[#92400e] tabular-nums">
                            {fmt(pending)}
                          </td>

                          <td className="border border-[#94a3b8] bg-[#eff6ff]/60 p-0">
                            <input
                              ref={(node) => {
                                qtyInputRefs.current[idx] = node;
                              }}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={val}
                              onKeyDown={(event) => {
                                if (
                                  event.key === "ArrowDown" ||
                                  event.key === "ArrowUp" ||
                                  event.key === "Enter"
                                ) {
                                  event.preventDefault();
                                  focusNextQty(
                                    idx,
                                    event.key === "ArrowUp"
                                      ? -1
                                      : 1
                                  );
                                }
                              }}
                              onChange={(e) =>
                                setQty((current) => ({
                                  ...current,
                                  [item.crm_order_item_id]:
                                    e.target.value.replace(
                                      /[^0-9]/g,
                                      ""
                                    ),
                                }))
                              }
                              placeholder="0"
                              className={`h-full min-h-[27px] w-full rounded-none border-0 text-center text-[11.5px] font-bold tabular-nums outline-none ${overPending
                                  ? "bg-[#ffe4e6] text-[#be123c] ring-2 ring-inset ring-[#e11d48]"
                                  : "bg-transparent text-slate-900 focus:bg-[#d3e3fd]/60 focus:ring-2 focus:ring-inset focus:ring-[#1a73e8]"
                                }`}
                            />
                          </td>

                          <td
                            className={`border border-[#94a3b8] bg-[#fff1f2]/60 px-1.5 font-semibold tabular-nums ${lowStock
                                ? "text-[#be123c]"
                                : "text-slate-700"
                              }`}
                          >
                            {liveStock !== undefined &&
                              Number.isFinite(liveStock)
                              ? fmt(liveStock)
                              : "—"}
                          </td>

                          <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 font-medium text-slate-700 tabular-nums">
                            {fmt(item.order_quantity)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    Array.from({ length: emptyRowCount }).map((_, idx) => (
                      <tr key={idx} className="h-[28px] bg-white text-center">
                        <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5 text-[10.5px] text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="border border-[#94a3b8] px-2 text-slate-300">
                          —
                        </td>
                        <td className="border border-[#94a3b8] px-2.5 text-left text-[11px] text-slate-400">
                          {idx === 0
                            ? "Select an Order No. from the right panel to load items..."
                            : ""}
                        </td>
                        <td className="border border-[#94a3b8] bg-[#fffbeb]/50 px-1.5" />
                        <td className="border border-[#94a3b8] bg-[#eff6ff]/40 px-1.5" />
                        <td className="border border-[#94a3b8] bg-[#fff1f2]/40 px-1.5" />
                        <td className="border border-[#94a3b8] bg-[#f8fafc] px-1.5" />
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Compact Table Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#94a3b8] bg-[#e6ecf2] px-3 py-1.5 text-[10.5px] text-slate-700">
              <span>
                Tip: Use ↑ ↓ or Enter to move quickly between qty rows
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {dispatchItems.length} items · Sending{" "}
                {fmt(totalSending)}
              </span>
            </div>

            {/* Shortcuts Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-[#f8fafc] px-3 py-1 text-[9.5px] text-slate-600">
              <span>{validationState.message}</span>
              <span>Clearing Order No. resets active draft</span>
            </div>
          </section>

          {/* RIGHT: ORDER CONTROL PANEL */}
          <aside className="space-y-2.5 rounded-[2px] border-[1.5px] border-[#64748b] bg-white p-2.5 shadow-2xs lg:sticky lg:top-20">
            {/* Status Bar */}
            <div className="flex items-center justify-between rounded-[2px] border border-[#94a3b8] bg-[#e6ecf2] px-2.5 py-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                Status
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] font-bold ${validationState.tone === "success"
                    ? "border-[#059669] bg-[#ecfdf5] text-[#065f46]"
                    : validationState.tone === "danger"
                      ? "border-[#e11d48] bg-[#fff1f2] text-[#9f1239]"
                      : validationState.tone === "warning"
                        ? "border-amber-500 bg-[#fef3c7] text-[#92400e]"
                        : "border-[#94a3b8] bg-white text-slate-700"
                  }`}
              >
                {validationState.tone === "success" ? (
                  <ShieldCheck size={12} />
                ) : validationState.tone === "danger" ? (
                  <AlertTriangle size={12} />
                ) : null}

                {validationState.status}
              </span>
            </div>

            {/* Form Fields */}
            <div className="divide-y divide-[#94a3b8] rounded-[2px] border border-[#94a3b8]">
              {/* Order Search */}
              <div
                className="grid grid-cols-[100px_1fr] items-center"
                ref={dropdownRef}
              >
                <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
                  Order No.
                </div>

                <div className="relative bg-white px-2">
                  <div className="flex h-[32px] items-center gap-1.5">
                    <Search size={12} className="shrink-0 text-slate-500" />

                    <input
                      ref={orderInputRef}
                      value={orderNo}
                      onFocus={() => {
                        if (suppressNextFocusOpenRef.current) {
                          suppressNextFocusOpenRef.current = false;
                          return;
                        }
                        setShowOptions(true);
                        setActiveOptionIndex(0);
                      }}
                      onKeyDown={handleOrderSearchKeyDown}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        if (!nextVal.trim()) {
                          clearSelectedOrderState();
                          return;
                        }
                        setOrderNo(nextVal);
                        setActiveOptionIndex(0);
                        setShowOptions(true);
                      }}
                      placeholder="Search order no..."
                      className="min-w-0 flex-1 bg-transparent text-[11.5px] font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                      autoComplete="off"
                    />

                    {orderNo && (
                      <button
                        type="button"
                        title="Clear order"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={clearSelectedOrderState}
                        className="shrink-0 rounded-[2px] p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    )}

                    <button
                      type="button"
                      title="Refresh order numbers"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => refetchOrderIds()}
                      disabled={refreshingOrders}
                      className="shrink-0 rounded-[2px] p-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0b57d0] disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw
                        size={12}
                        className={
                          refreshingOrders ? "animate-spin" : ""
                        }
                      />
                    </button>
                  </div>

                  {showOptions && (
                    <div className="absolute left-0 right-0 z-50 mt-0.5 max-h-60 overflow-y-auto rounded-[2px] border border-[#64748b] bg-white shadow-xl">
                      {filteredOrders.length ? (
                        filteredOrders.map((order, optionIndex) => (
                          <button
                            type="button"
                            key={order.crm_order_id}
                            role="option"
                            aria-selected={
                              optionIndex === activeOptionIndex
                            }
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() =>
                              setActiveOptionIndex(optionIndex)
                            }
                            onClick={() => selectOrder(order)}
                            className={`flex w-full items-center justify-between gap-2 border-b border-slate-200 px-2.5 py-1.5 text-left last:border-0 ${optionIndex === activeOptionIndex
                                ? "bg-[#d3e3fd] text-[#0b57d0]"
                                : "hover:bg-slate-50"
                              }`}
                          >
                            <b className="truncate text-[11.5px] font-bold text-slate-900">
                              {order.order_number}
                            </b>

                            <span className="shrink-0 text-[10px] text-slate-500">
                              Select
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="p-2.5 text-center text-[11px] text-slate-500">
                          {refreshingOrders
                            ? "Refreshing order numbers..."
                            : "No matching order number found"}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {orderDetailLoading && (
                <div className="bg-[#eff6ff] px-2.5 py-1 text-[10.5px] font-semibold text-[#0b57d0]">
                  Loading order...
                </div>
              )}

              {/* Order Date */}
              <div className="grid grid-cols-[100px_1fr] items-center">
                <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
                  Order Date
                </div>

                <div className="bg-[#f8fafc] px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700">
                  {selectedOrder
                    ? dateLabel(selectedOrder.verified_at)
                    : "—"}
                </div>
              </div>

              {/* Dispatch Date */}
              <div className="grid grid-cols-[100px_1fr] items-center">
                <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
                  Dispatch Date
                </div>

                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-[32px] w-full bg-white px-2.5 text-[11.5px] font-semibold text-slate-900 outline-none focus:bg-[#eff6ff]"
                />
              </div>

              {/* Party Name */}
              <div className="grid grid-cols-[100px_1fr] items-center">
                <div className="flex h-full items-center border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
                  Party Name
                </div>

                <div
                  className="truncate bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-slate-900"
                  title={selectedOrder?.party_name}
                >
                  {selectedOrder?.party_name || "—"}
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-[100px_1fr] items-center">
                <div className="flex h-full items-center gap-1 border-r border-[#94a3b8] bg-[#e6ecf2] px-2 py-1.5 text-[10.5px] font-bold text-slate-800">
                  <MapPin size={11} className="text-slate-600" />
                  Location
                </div>

                <select
                  value={selectedLocation}
                  onChange={(e) =>
                    setSelectedLocation(e.target.value)
                  }
                  className="h-[32px] w-full bg-white px-2.5 text-[11.5px] font-semibold text-slate-900 outline-none disabled:bg-[#f8fafc] disabled:text-slate-400"
                  disabled={!selectedOrder}
                >
                  <option value="">Select Location</option>
                  {(selectedOrder?.location_options?.length
                    ? selectedOrder.location_options
                    : locationOptions
                  ).map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Remarks */}
            <div className="overflow-hidden rounded-[2px] border border-[#94a3b8]">
              <div className="border-b border-[#94a3b8] bg-[#e6ecf2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                Remarks By CRM
              </div>

              <textarea
                ref={remarksRef}
                rows={3}
                value={remarks}
                readOnly
                tabIndex={-1}
                placeholder="Enter dispatch remarks, transport or challan details..."
                className="w-full resize-none cursor-not-allowed pointer-events-none bg-white p-2 text-[11.5px] text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Submit Button */}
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
              className="flex h-[34px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#1a73e8] px-4 text-[11.5px] font-bold tracking-wide text-white transition hover:bg-[#1557b0] active:bg-[#12468e] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 cursor-pointer"
            >
              <Truck size={14} />
              {saving
                ? "Submitting Dispatch..."
                : "Submit Dispatch"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}