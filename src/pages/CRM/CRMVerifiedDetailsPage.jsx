// import { useParams } from "react-router-dom";
// import {
//   useState,
//   useMemo,
//   useEffect,
//   useRef,
// } from "react";

// import { useAuth } from "../../context/AuthContext";
// import { useCachedProducts } from "../../hooks/useCachedProducts";
// import { punchOrderToSheet } from "../../api/punchApi";
// import API from "../../api/axios";

// import MobilePageHeader from "../../components/MobilePageHeader";
// import ConfirmModal from "../../components/ConfirmModal";

// import SS_pdf_before_punch from "../../components/pdf/SS_pdf_before_punch";
// import DispatchPDF from "../../components/pdf/DispatchPDF";

// import CRMVerifiedTable from "../../components/verifiedDetailsPage/CRMVerifiedTable";
// import EditQuantityModal from "../../components/verifiedDetailsPage/EditQuantityModal";

// import PDFModal from "../../components/pdf/PDFModal";
// import FullPageLoader from "../../components/FullPageLoader";

// import { useVerifiedOrderDetail } from "../../hooks/useVerifiedOrderDetail";
// import CustomLoader from "../../components/CustomLoader";

// import { useCargoDetails } from "../../hooks/CRM/useCargoDetails";
// import { useGSTDetails } from "../../hooks/CRM/useGSTDetails";

// import BackButton from "../../Layout/BackButton";
// import useFuseSearch from "../../hooks/useFuseSearch";

// import { FaPlus, FaFilePdf } from "react-icons/fa";
// import { FileText, Warehouse, Search, X } from "lucide-react";


// export default function CRMVerifiedDetailsPage() {
//   const { user } = useAuth();
//   const { id } = useParams();

//   const {
//     order,
//     isLoading,
//     error,
//     refetch,
//   } = useVerifiedOrderDetail(id);

//   /* =========================================================
//      BASIC STATE
//   ========================================================= */

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [showEditModal, setShowEditModal] = useState(false);
//   const [editingItem, setEditingItem] = useState(null);
//   const [editQty, setEditQty] = useState("");

//   /* =========================================================
//      ADD PRODUCT
//   ========================================================= */

//   const [newProduct, setNewProduct] = useState("");
//   const [newQty, setNewQty] = useState("");
//   const [newPrice, setNewPrice] = useState("");

//   const [productSearch, setProductSearch] = useState("");
//   const [productDropdownOpen, setProductDropdownOpen] =
//     useState(false);
//   const [productHighlightIndex, setProductHighlightIndex] =
//     useState(0);

//   const addProductInputRef = useRef(null);
//   const productDropdownRef = useRef(null);

//   /* =========================================================
//      DISPATCH / PDF
//   ========================================================= */

//   const [dispatchLocation, setDispatchLocation] = useState("");

//   const [pdfModalOpen, setPdfModalOpen] = useState(false);
//   const [selectedPdfFilter, setSelectedPdfFilter] =
//     useState("");

//   /* =========================================================
//      AUTO PUNCH
//   ========================================================= */

//   const [pendingAutoPunch, setPendingAutoPunch] =
//     useState(false);

//   const [previousItemIds, setPreviousItemIds] =
//     useState([]);

//   /* =========================================================
//      CARGO
//   ========================================================= */

//   const [cargoDetails, setCargoDetails] = useState({
//     cargoName: "",
//     cargoParcel: "",
//     cargoMobile: "",
//     cargoLocation: "",
//   });

//   /* =========================================================
//      DATA
//   ========================================================= */

//   const { data: allProducts = [] } = useCachedProducts();
//   const { data: cargoList = [] } = useCargoDetails();
//   const { data: gstList = [] } = useGSTDetails();

//   /* =========================================================
//      PRODUCT MAP
//      Faster lookup than repeated .find()
//   ========================================================= */

//   const productMap = useMemo(() => {
//     const map = new Map();

//     for (const product of allProducts) {
//       if (product?.product_id != null) {
//         map.set(product.product_id, product);
//       }
//     }

//     return map;
//   }, [allProducts]);

//   /* =========================================================
//      CARGO MATCH
//   ========================================================= */

//   useEffect(() => {
//     if (!cargoList.length || !order?.ss_party_name) return;

//     const partyName =
//       order.ss_party_name.toLowerCase().trim();

//     const matchedCargo = cargoList.find(
//       (cargo) =>
//         cargo.party_name?.toLowerCase().trim() === partyName
//     );

//     if (matchedCargo) {
//       setCargoDetails({
//         cargoName: matchedCargo.cargo_name || "",
//         cargoParcel: matchedCargo.parcel_size || "",
//         cargoMobile: matchedCargo.mobile_number || "",
//         cargoLocation: matchedCargo.cargo_location || "",
//       });
//     }
//   }, [cargoList, order?.ss_party_name]);

//   /* =========================================================
//      CRM CODE
//   ========================================================= */

//   const crmMapping = {
//     "Ankita Dhingra": "AD-AP",
//     "Prince Gupta": "PG-AP",
//     "Ajit Mishra": "AM-AP",
//     "Harish Sharma": "HS-AP",
//     "Simran Khanna": "SK-AP",
//     "Rahul Kumar": "RK-AP",
//     "Vivek Sharma": "VS-AP",
//     "Aarti Singh": "AS-AP",
//     "Kritika Jha": "KJ-AP",
//   };

//   const orderCode = crmMapping[order?.crm_name]
//     ? `${crmMapping[order.crm_name]}${order.id}`
//     : `${order?.crm_name || "-"} ${order?.id || ""}`;

//   /* =========================================================
//      ENRICH ITEMS
//   ========================================================= */

//   const enrichedItems = useMemo(() => {
//     if (!order?.items?.length) return [];

//     const merged = order.items.map((item) => {
//       const product = productMap.get(item.product);

//       return {
//         ...item,

//         virtual_stock:
//           product?.virtual_stock ?? null,

//         cartoon_size:
//           product?.cartoon_size ?? "-",

//         price:
//           product?.price ?? "-",

//         sub_category:
//           product?.sub_category ?? "-",

//         rack_no:
//           product?.rack_no ?? "-",

//         product_name:
//           product?.product_name ??
//           item.product_name ??
//           "-",

//         mumbai_stock:
//           product?.mumbai_stock ?? null,
//       };
//     });

//     return merged.sort((a, b) => {
//       const categoryCompare =
//         (a.sub_category || "").localeCompare(
//           b.sub_category || ""
//         );

//       if (categoryCompare !== 0) {
//         return categoryCompare;
//       }

//       return (a.product_name || "").localeCompare(
//         b.product_name || ""
//       );
//     });
//   }, [order?.items, productMap]);

//   /* =========================================================
//      ESTIMATED TOTAL
//   ========================================================= */

//   const estimatedTotal = useMemo(() => {
//     const location =
//       order?.dispatch_location ||
//       dispatchLocation ||
//       "Delhi";

//     return enrichedItems.reduce((sum, item) => {
//       const orderedQty = Number(item.quantity || 0);
//       const price = parseFloat(item.price);

//       if (Number.isNaN(price) || price <= 0) {
//         return sum;
//       }

//       const availableStock =
//         location === "Mumbai"
//           ? Number(item.mumbai_stock || 0)
//           : Number(item.virtual_stock || 0);

//       if (availableStock <= 0) {
//         return sum;
//       }

//       const billableQty = Math.min(
//         orderedQty,
//         availableStock
//       );

//       return sum + billableQty * price;
//     }, 0);
//   }, [
//     enrichedItems,
//     order?.dispatch_location,
//     dispatchLocation,
//   ]);

//   /* =========================================================
//      GST
//   ========================================================= */

//   const currentGST = useMemo(() => {
//     if (!gstList.length || !order?.ss_party_name) {
//       return 0;
//     }

//     const partyName =
//       order.ss_party_name.toLowerCase().trim();

//     const matchedGST = gstList.find(
//       (gst) =>
//         gst.party_name?.toLowerCase().trim() ===
//         partyName
//     );

//     return Number(matchedGST?.percentage || 0);
//   }, [gstList, order?.ss_party_name]);

//   const gstAmount = useMemo(() => {
//     return (estimatedTotal * currentGST) / 100;
//   }, [estimatedTotal, currentGST]);

//   /* =========================================================
//      PRODUCT SEARCH
//      Same lightweight search concept as OrderItemsTable
//   ========================================================= */

//   const fuseResults = useFuseSearch(
//     allProducts,
//     productSearch,
//     {
//       keys: [
//         "product_name",
//         "sale_names",
//       ],
//       threshold: 0.3,
//     }
//   );

//   const filteredProducts = useMemo(() => {
//     if (!productSearch.trim()) {
//       return [];
//     }

//     return fuseResults.slice(0, 15);
//   }, [fuseResults, productSearch]);

//   /* =========================================================
//      CLOSE PRODUCT DROPDOWN OUTSIDE
//   ========================================================= */

//   useEffect(() => {
//     const handleOutsideClick = (event) => {
//       if (
//         productDropdownRef.current &&
//         !productDropdownRef.current.contains(event.target)
//       ) {
//         setProductDropdownOpen(false);
//       }
//     };

//     document.addEventListener(
//       "mousedown",
//       handleOutsideClick
//     );

//     return () => {
//       document.removeEventListener(
//         "mousedown",
//         handleOutsideClick
//       );
//     };
//   }, []);

//   /* =========================================================
//      SELECT PRODUCT
//   ========================================================= */

//   const handleSelectProduct = (product) => {
//     if (!product) return;

//     setNewProduct(product.product_id);
//     setNewPrice(product.price || 0);

//     /*
//       Preserve previous behavior:
//       default quantity = carton size
//     */
//     setNewQty(
//       product.cartoon_size != null
//         ? String(product.cartoon_size)
//         : "1"
//     );

//     setProductSearch(
//       product.product_name || ""
//     );

//     setProductDropdownOpen(false);
//     setProductHighlightIndex(0);
//   };

//   /* =========================================================
//      PRODUCT SEARCH KEYBOARD
//   ========================================================= */

//   const handleProductSearchKeyDown = (event) => {
//     if (event.key === "Escape") {
//       event.preventDefault();
//       setProductDropdownOpen(false);
//       return;
//     }

//     if (!productDropdownOpen) {
//       if (
//         event.key === "ArrowDown" ||
//         event.key === "ArrowUp"
//       ) {
//         setProductDropdownOpen(true);
//       }

//       return;
//     }

//     if (!filteredProducts.length) {
//       return;
//     }

//     if (event.key === "ArrowDown") {
//       event.preventDefault();

//       setProductHighlightIndex((prev) =>
//         prev < filteredProducts.length - 1
//           ? prev + 1
//           : 0
//       );

//       return;
//     }

//     if (event.key === "ArrowUp") {
//       event.preventDefault();

//       setProductHighlightIndex((prev) =>
//         prev > 0
//           ? prev - 1
//           : filteredProducts.length - 1
//       );

//       return;
//     }

//     if (event.key === "Enter") {
//       event.preventDefault();

//       const selected =
//         filteredProducts[productHighlightIndex];

//       if (selected) {
//         handleSelectProduct(selected);
//       }
//     }
//   };

//   /* =========================================================
//      ADD PRODUCT
//   ========================================================= */

//   const handleAddProduct = async () => {
//     const cleanQty = String(newQty ?? "")
//       .replace(/\D/g, "");

//     if (!newProduct) {
//       alert("Please select a product.");
//       addProductInputRef.current?.focus();
//       return;
//     }

//     if (!cleanQty || Number(cleanQty) <= 0) {
//       alert("Please enter a valid quantity greater than 0.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const existingIds =
//         order?.items?.map((item) => item.id) || [];

//       setPreviousItemIds(existingIds);

//       await API.post(
//         `/crm/verified/${order.id}/add-item/`,
//         {
//           product_id: newProduct,
//           quantity: cleanQty,
//         }
//       );

//       if (order.punched) {
//         setPendingAutoPunch(true);
//       }

//       await refetch();

//       setNewProduct("");
//       setNewQty("");
//       setNewPrice("");

//       setProductSearch("");
//       setProductDropdownOpen(false);
//       setProductHighlightIndex(0);

//     } catch (err) {
//       alert(
//         err.response?.data?.error ||
//         "Failed to add product."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* =========================================================
//      QUANTITY INPUT
//      NUMERIC ONLY
//   ========================================================= */

//   const handleQuantityInput = (event) => {
//     const numericValue = event.target.value.replace(
//       /\D/g,
//       ""
//     );

//     setNewQty(numericValue);
//   };

//   /* =========================================================
//      ORDER PUNCH
//   ========================================================= */

//   const handleOrderPunch = () => {
//     if (!order?.items?.length) {
//       alert("No items to punch!");
//       return;
//     }

//     setDispatchLocation("");
//     setIsModalOpen(true);
//   };

//   /* =========================================================
//      CONFIRM PUNCH
//   ========================================================= */

//   const confirmOrderPunch = async () => {
//     if (!order?.items?.length) return;

//     setLoading(true);
//     setIsModalOpen(false);

//     try {
//       const data = await punchOrderToSheet(
//         order,
//         dispatchLocation
//       );

//       if (data.success) {
//         await refetch();

//         setSelectedPdfFilter("");
//         setPdfModalOpen(true);
//       } else {
//         alert("Error: " + data.error);
//       }
//     } catch (err) {
//       alert(
//         "Something went wrong while punching order"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* =========================================================
//      EDIT QUANTITY
//   ========================================================= */

//   const handleEditQuantity = async (
//     itemId,
//     newQty
//   ) => {
//     if (
//       newQty === "" ||
//       newQty === null ||
//       newQty === undefined ||
//       Number(newQty) <= 0 ||
//       Number.isNaN(Number(newQty))
//     ) {
//       alert("Invalid quantity!");
//       return;
//     }

//     try {
//       const res = await API.post(
//         `/crm/verified/item/${itemId}/update/`,
//         {
//           quantity: newQty,
//         }
//       );

//       alert(res.data.message);
//       await refetch();

//     } catch (err) {
//       alert(
//         err.response?.data?.error ||
//         "Failed to update quantity."
//       );
//     }
//   };

//   /* =========================================================
//      DELETE ITEM
//   ========================================================= */

//   const handleDeleteItem = async (itemId) => {
//     if (
//       !window.confirm(
//         "Are you sure you want to delete this item?"
//       )
//     ) {
//       return;
//     }

//     try {
//       const res = await API.delete(
//         `/crm/verified/item/${itemId}/delete/`
//       );

//       alert(res.data.message);
//       await refetch();

//     } catch (err) {
//       alert(
//         err.response?.data?.error ||
//         "Failed to delete item."
//       );
//     }
//   };

//   /* =========================================================
//      PDF CONFIRM
//   ========================================================= */

//   const handleConfirmPDF = () => {
//     setPdfModalOpen(false);

//     let filteredItems = enrichedItems;

//     if (selectedPdfFilter === "ACCESSORIES") {
//       filteredItems = enrichedItems.filter(
//         (item) =>
//           !(
//             item.sub_category
//               ?.toLowerCase()
//               .includes("battery") ||
//             item.product_name
//               ?.toLowerCase()
//               .includes("battery")
//           )
//       );
//     }

//     if (selectedPdfFilter === "BATTERY") {
//       filteredItems = enrichedItems.filter(
//         (item) =>
//           item.sub_category
//             ?.toLowerCase()
//             .includes("battery") ||
//           item.product_name
//             ?.toLowerCase()
//             .includes("battery")
//       );
//     }

//     DispatchPDF(
//       order,
//       filteredItems,
//       orderCode,
//       order.dispatch_location,
//       cargoDetails,
//       gstAmount,
//       currentGST
//     );
//   };

//   /* =========================================================
//      AUTO PUNCH NEW ITEM
//   ========================================================= */

//   useEffect(() => {
//     if (!pendingAutoPunch || !order?.punched) {
//       return;
//     }

//     if (!enrichedItems?.length) {
//       return;
//     }

//     const newlyAddedItem =
//       enrichedItems.find(
//         (item) =>
//           !previousItemIds.includes(item.id)
//       );

//     if (newlyAddedItem) {
//       handleSingleRowPunch(newlyAddedItem);
//       setPendingAutoPunch(false);
//     }
//   }, [
//     pendingAutoPunch,
//     enrichedItems,
//     previousItemIds,
//   ]);

//   /* =========================================================
//      SINGLE ROW PUNCH
//   ========================================================= */

//   const handleSingleRowPunch = async (item) => {
//     try {
//       setLoading(true);

//       const rowLocation =
//         order.dispatch_location ||
//         dispatchLocation ||
//         "Delhi";

//       const singleOrder = {
//         id: order.id,
//         order_id: order.order_id,
//         ss_party_name: order.ss_party_name,
//         crm_name: order.crm_name,
//         dispatch_location: rowLocation,
//         is_single_row: true,

//         items: [
//           {
//             product_name: item.product_name,
//             quantity: item.quantity,
//             id: item.id,
//           },
//         ],
//       };

//       const res = await punchOrderToSheet(
//         singleOrder,
//         rowLocation
//       );

//       if (res.success) {
//         alert("Row punched successfully!");
//       } else {
//         alert(
//           "Error punching row: " + res.error
//         );
//       }

//     } catch (err) {
//       alert(
//         "Something went wrong while punching this row."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* =========================================================
//      LOADING / ERROR
//   ========================================================= */

//   if (isLoading) {
//     return (
//       <CustomLoader
//         fullScreen
//         text="Loading order details..."
//       />
//     );
//   }

//   if (error) {
//     return (
//       <div className="p-6 text-red-600">
//         Error loading order
//       </div>
//     );
//   }

//   if (!order) {
//     return (
//       <div className="p-6 text-red-600">
//         No order found
//       </div>
//     );
//   }

//   /* =========================================================
//      UI
//   ========================================================= */

//   return (
//     <>
//       {loading && (
//         <FullPageLoader text="Processing..." />
//       )}

//       <div className="p-3 sm:p-0 space-y-3 pb-24">

//         {/* =================================================
//             DISPATCH LOCATION MODAL
//         ================================================= */}

//         <ConfirmModal
//           isOpen={isModalOpen}
//           title="Select Dispatch Location"
//           message="Please select dispatch location before punching"
//           confirmText="Confirm"
//           cancelText="Cancel"
//           confirmColor="bg-blue-600 hover:bg-blue-700"
//           loading={loading}
//           onCancel={() =>
//             setIsModalOpen(false)
//           }
//           onConfirm={confirmOrderPunch}
//           disableConfirm={!dispatchLocation}
//         >
//           <div className="flex gap-3 mb-4">

//             <button
//               type="button"
//               onClick={() =>
//                 setDispatchLocation("Delhi")
//               }
//               className={`
//                 flex-1
//                 py-2
//                 rounded
//                 border
//                 text-sm
//                 font-medium
//                 transition
//                 ${dispatchLocation === "Delhi"
//                   ? "bg-blue-600 text-white border-blue-600"
//                   : "bg-white text-gray-700 hover:bg-gray-50"
//                 }
//               `}
//             >
//               Delhi
//             </button>

//             <button
//               type="button"
//               onClick={() =>
//                 setDispatchLocation("Mumbai")
//               }
//               className={`
//                 flex-1
//                 py-2
//                 rounded
//                 border
//                 text-sm
//                 font-medium
//                 transition
//                 ${dispatchLocation === "Mumbai"
//                   ? "bg-blue-600 text-white border-blue-600"
//                   : "bg-white text-gray-700 hover:bg-gray-50"
//                 }
//               `}
//             >
//               Mumbai
//             </button>

//           </div>
//         </ConfirmModal>


//         {/* =================================================
//             PDF MODAL
//         ================================================= */}

//         <PDFModal
//           isOpen={pdfModalOpen}
//           onClose={() =>
//             setPdfModalOpen(false)
//           }
//           onConfirm={handleConfirmPDF}
//           selectedFilter={selectedPdfFilter}
//           setSelectedFilter={
//             setSelectedPdfFilter
//           }
//           cargoDetails={cargoDetails}
//           setCargoDetails={
//             setCargoDetails
//           }
//           estimatedTotal={estimatedTotal}
//           gstPercentage={currentGST}
//           gstAmount={gstAmount}
//         />




//         {/* =================================================
//             MOBILE HEADER
//         ================================================= */}

//         <MobilePageHeader title={orderCode} />


//         {/* =================================================
//             MAIN ORDER HEADER
//         ================================================= */}
//         {/* =========================================================
//     ORDER HEADER + ADD PRODUCT
// ========================================================= */}
//         <div
//           className="
//     relative
//     z-30
//     mt-15
//     sm:mt-0
//     bg-white
//     border
//     border-slate-300
//     rounded
//     shadow-sm
//     overflow-visible
//   "
//         >
//           {/* =======================================================
//       TOP ORDER HEADER
//   ======================================================= */}
//           <div
//             className="
//       flex
//       flex-col
//       lg:flex-row
//       lg:items-center
//       lg:justify-between
//       gap-3
//       px-3
//       sm:px-4
//       py-2.5
//       border-b
//       border-slate-300
//       bg-gradient-to-r
//       from-slate-300
//       via-white
//       to-blue-50/30
//     "
//           >
//             {/* LEFT : ORDER DETAILS */}
//             <div
//               className="
//         flex
//         items-center
//         gap-3
//         min-w-0
//         flex-1
//       "
//             >
//               {/* BACK */}
//               <div className="hidden md:flex shrink-0">
//                 <BackButton />
//               </div>

//               {/* ORDER CODE */}
//               <div
//                 className="
//           min-w-0
//           max-w-[180px]
//           sm:max-w-[220px]
//         "
//               >
//                 <div
//                   className="
//             flex
//             items-center
//             gap-1.5
//             text-[9px]
//             uppercase
//             tracking-wider
//             font-semibold
//             
//           "
//                 >
//                   <span
//                     className="
//               w-1.5
//               h-1.5
//               rounded-full
//               bg-blue-500
//             "
//                   />
//                   Order Code
//                 </div>

//                 <div
//                   className="
//             mt-0.5
//             text-sm
//             sm:text-[15px]
//             font-bold
//             
//             truncate
//           "
//                   title={orderCode}
//                 >
//                   {orderCode}
//                 </div>
//               </div>

//               {/* SEPARATOR */}
//               <div
//                 className="
//           hidden sm:block
//           w-px
//           h-8
//           bg-slate-200
//           shrink-0
//         "
//               />

//               {/* ORDER ID */}
//               <div
//                 className="
//           hidden sm:block
//           min-w-0
//           max-w-[190px]
//         "
//               >
//                 <div
//                   className="
//             text-[9px]
//             uppercase
//             tracking-wider
//             font-semibold
//             
//           "
//                 >
//                   Order ID
//                 </div>

//                 <div
//                   className="
//             mt-0.5
//             text-xs
//             font-semibold
//             
//             truncate
//           "
//                   title={order.order_id || "-"}
//                 >
//                   {order.order_id || "-"}
//                 </div>
//               </div>

//               {/* SEPARATOR */}
//               <div
//                 className="
//           hidden sm:block
//           w-px
//           h-8
//           bg-slate-200
//           shrink-0
//         "
//               />

//               {/* WAREHOUSE */}
//               <div
//                 className="
//           flex
//           items-center
//           gap-2
//           shrink-0
//           px-2
//           py-1.5
//           rounded-lg
//           bg-blue-50
//           border
//           border-blue-100
//         "
//               >
//                 <div
//                   className="
//             flex
//             items-center
//             justify-center
//             w-7
//             h-7
//             rounded
//             bg-white
//             border
//             border-blue-100
//           "
//                 >
//                   <Warehouse
//                     size={14}
//                     className="text-blue-600"
//                   />
//                 </div>

//                 <div>
//                   <div
//                     className="
//               text-[8px]
//               uppercase
//               tracking-wider
//               font-semibold
//               
//               leading-none
//             "
//                   >
//                     Warehouse
//                   </div>

//                   <div
//                     className="
//               mt-1
//               text-[11px]
//               font-bold
//               text-blue-600
//               leading-none
//             "
//                   >
//                     {order.dispatch_location ||
//                       dispatchLocation ||
//                       "Delhi"}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* =====================================================
//         RIGHT : DOCUMENT ACTIONS
//     ===================================================== */}
//             <div
//               className="
//         flex
//         items-center
//         justify-between
//         sm:justify-end
//         gap-2
//         shrink-0
//       "
//             >
//               {/* DOCUMENT LABEL */}
//               <div
//                 className="
//           hidden
//           xl:flex
//           items-center
//           gap-1.5
//           mr-1
//           text-[9px]
//           uppercase
//           tracking-wider
//           font-semibold
//           
//         "
//               >
//                 <FileText size={12} />
//                 Documents
//               </div>

//               {/* DISPATCH PDF */}
//               {order.punched && (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setSelectedPdfFilter("");
//                     setPdfModalOpen(true);
//                   }}
//                   className="
//             inline-flex
//             items-center
//             justify-center
//             gap-1.5
//             px-3
//             py-1.5
//             rounded-lg
//             bg-orange-500
//             hover:bg-orange-600
//             active:bg-orange-700
//             text-white
//             text-[11px]
//             font-semibold
//             shadow-sm
//             transition
//             duration-150
//             cursor-pointer
//             whitespace-nowrap
//           "
//                 >
//                   <FaFilePdf size={11} />
//                   Dispatch PDF
//                 </button>
//               )}

//               {/* BEFORE PUNCH PDF */}
//               {!order.punched && (
//                 <div className="shrink-0">
//                   <SS_pdf_before_punch
//                     id="verified-order-pdf-btn"
//                     order={order}
//                     items={enrichedItems}
//                   />
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* =======================================================
//       ADD PRODUCT BAR
//   ======================================================= */}
//           <div
//             className="
//       relative
//       z-40
//       px-3
//       sm:px-4
//       py-2
//       bg-white
//       rounded-b-xl
//     "
//           >
//             <div
//               className="
//         flex
//         flex-col
//         sm:flex-row
//         items-stretch
//         sm:items-center
//         gap-2
//       "
//             >
//               {/* ADD PRODUCT LABEL */}
//               <div
//                 className="
//           flex
//           items-center
//           gap-2
//           shrink-0
//           text-[11px]
//           font-semibold
//           text-slate-600
//         "
//               >
//                 <span
//                   className="
//             flex
//             items-center
//             justify-center
//             w-7
//             h-7
//             rounded-lg
//             bg-blue-50
//             border
//             border-blue-100
//             text-blue-600
//           "
//                 >
//                   <FaPlus size={10} />
//                 </span>

//                 <span className="whitespace-nowrap">
//                   Add Product
//                 </span>
//               </div>

//               {/* PRODUCT SEARCH */}
//               <div
//                 ref={productDropdownRef}
//                 className="
//           relative
//           flex-1
//           min-w-0
//         "
//               >
//                 <div
//                   className="
//             flex
//             items-center
//             min-h-[36px]
//             border
//             border-slate-300
//             rounded-lg
//             bg-white
//             overflow-hidden
//             transition
//             duration-150
//             focus-within:border-blue-500
//             focus-within:ring-2
//             focus-within:ring-blue-100
//           "
//                 >
//                   <Search
//                     size={14}
//                     className="
//               ml-2.5
//               shrink-0
//               
//             "
//                   />

//                   <input
//                     ref={addProductInputRef}
//                     type="text"
//                     value={productSearch}
//                     onChange={(event) => {
//                       setProductSearch(event.target.value);
//                       setProductHighlightIndex(0);
//                       setProductDropdownOpen(true);

//                       if (
//                         event.target.value !== productSearch
//                       ) {
//                         setNewProduct("");
//                         setNewPrice("");
//                       }
//                     }}
//                     onFocus={() => {
//                       if (productSearch.trim()) {
//                         setProductDropdownOpen(true);
//                       }
//                     }}
//                     onKeyDown={handleProductSearchKeyDown}
//                     placeholder="Search product or sale name..."
//                     autoComplete="off"
//                     className="
//               w-full
//               min-w-0
//               px-2
//               py-2
//               text-xs
//               
//               bg-transparent
//               outline-none
//               placeholder:
//             "
//                   />

//                   {productSearch && (
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setProductSearch("");
//                         setNewProduct("");
//                         setNewQty("");
//                         setNewPrice("");
//                         setProductDropdownOpen(false);
//                         setProductHighlightIndex(0);
//                         addProductInputRef.current?.focus();
//                       }}
//                       className="
//                 mr-1.5
//                 p-1
//                 rounded
//                 
//                 hover:
//                 hover:bg-slate-100
//                 transition
//                 cursor-pointer
//               "
//                     >
//                       <X size={13} />
//                     </button>
//                   )}
//                 </div>

//                 {/* =================================================
//             PRODUCT DROPDOWN
//         ================================================= */}
//                 {productDropdownOpen &&
//                   productSearch.trim() && (
//                     <div
//                       className="
//                 absolute
//                 left-0
//                 right-0
//                 top-full
//                 mt-1
//                 bg-white
//                 border
//                 border-slate-300
//                 rounded-lg
//                 shadow-xl
//                 overflow-hidden
//                 z-[9999]
//               "
//                     >
//                       {filteredProducts.length > 0 ? (
//                         <div className="max-h-[280px] overflow-y-auto">
//                           {filteredProducts.map(
//                             (product, index) => {
//                               const saleNames =
//                                 Array.isArray(
//                                   product.sale_names
//                                 )
//                                   ? product.sale_names
//                                   : [];

//                               const matchedSaleName =
//                                 saleNames.find(
//                                   (name) =>
//                                     typeof name === "string" &&
//                                     name
//                                       .toLowerCase()
//                                       .includes(
//                                         productSearch.toLowerCase()
//                                       )
//                                 );

//                               return (
//                                 <button
//                                   type="button"
//                                   key={product.product_id}
//                                   onMouseDown={(event) => {
//                                     event.preventDefault();
//                                   }}
//                                   onClick={() =>
//                                     handleSelectProduct(product)
//                                   }
//                                   className={`
//                             w-full
//                             text-left
//                             px-3
//                             py-2
//                             border-b
//                             border-slate-100
//                             last:border-b-0
//                             flex
//                             items-center
//                             justify-between
//                             gap-3
//                             cursor-pointer
//                             transition
//                             ${productHighlightIndex ===
//                                       index
//                                       ? "bg-blue-50"
//                                       : "bg-white hover:bg-slate-50"
//                                     }
//                           `}
//                                 >
//                                   <div
//                                     className="
//                               min-w-0
//                               flex
//                               flex-col
//                               leading-tight
//                             "
//                                   >
//                                     {matchedSaleName && (
//                                       <span
//                                         className="
//                                   text-[9px]
//                                   text-blue-600
//                                   italic
//                                   truncate
//                                 "
//                                       >
//                                         {matchedSaleName}
//                                       </span>
//                                     )}

//                                     <span
//                                       className="
//                                 text-xs
//                                 font-semibold
//                                 
//                                 truncate
//                               "
//                                     >
//                                       {product.product_name}
//                                     </span>
//                                   </div>

//                                   {product.cartoon_size && (
//                                     <span
//                                       className="
//                                 shrink-0
//                                 text-[9px]
//                                 
//                               "
//                                     >
//                                       Carton {product.cartoon_size}
//                                     </span>
//                                   )}
//                                 </button>
//                               );
//                             }
//                           )}
//                         </div>
//                       ) : (
//                         <div
//                           className="
//                     px-3
//                     py-4
//                     text-center
//                     text-xs
//                     
//                   "
//                         >
//                           No products found
//                         </div>
//                       )}
//                     </div>
//                   )}
//               </div>

//               {/* QUANTITY */}
//               <div
//                 className="
//           w-full
//           sm:w-[100px]
//           shrink-0
//         "
//               >
//                 <input
//                   type="text"
//                   inputMode="numeric"
//                   pattern="[0-9]*"
//                   value={newQty}
//                   onChange={handleQuantityInput}
//                   onKeyDown={(event) => {
//                     const allowedKeys = [
//                       "Backspace",
//                       "Delete",
//                       "ArrowLeft",
//                       "ArrowRight",
//                       "Tab",
//                       "Home",
//                       "End",
//                     ];

//                     if (allowedKeys.includes(event.key)) {
//                       return;
//                     }

//                     if (event.key === "Enter") {
//                       event.preventDefault();
//                       handleAddProduct();
//                       return;
//                     }

//                     if (!/^\d$/.test(event.key)) {
//                       event.preventDefault();
//                     }
//                   }}
//                   placeholder="Qty"
//                   autoComplete="off"
//                   className="
//             w-full
//             min-h-[36px]
//             px-3
//             py-2
//             text-xs
//             text-center
//             
//             border
//             border-slate-300
//             rounded-lg
//             bg-white
//             outline-none
//             transition
//             duration-150
//             focus:border-blue-500
//             focus:ring-2
//             focus:ring-blue-100
//           "
//                 />
//               </div>

//               {/* ADD BUTTON */}
//               <button
//                 type="button"
//                 onClick={handleAddProduct}
//                 disabled={loading}
//                 className="
//           inline-flex
//           items-center
//           justify-center
//           gap-1.5
//           min-h-[36px]
//           px-6
//           rounded-lg
//           bg-emerald-600
//           hover:bg-emerald-700
//           active:bg-emerald-800
//           disabled:bg-slate-300
//           disabled:cursor-not-allowed
//           text-white
//           text-xs
//           font-semibold
//           shadow-sm
//           transition
//           duration-150
//           cursor-pointer
//           shrink-0
//         "
//               >
//                 <FaPlus size={10} />
//                 Add
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* =================================================
//             MAIN CONTENT
//         ================================================= */}

//         <div className="grid grid-cols-12 gap-3">

//           {/* =================================================
//               TABLE
//           ================================================= */}

//           <div className="col-span-12">

//             <CRMVerifiedTable
//               items={enrichedItems}
//               order={order}
//               user={user}
//               setEditingItem={setEditingItem}
//               setEditQty={setEditQty}
//               setShowEditModal={
//                 setShowEditModal
//               }
//               handleDeleteItem={
//                 handleDeleteItem
//               }
//               handleSingleRowPunch={
//                 handleSingleRowPunch
//               }
//               estimatedTotal={estimatedTotal}
//             />


//             {/* ORDER PUNCH */}

//             <div className="flex justify-end mt-2">

//               <button
//                 type="button"
//                 onClick={handleOrderPunch}
//                 disabled={
//                   order.punched || loading
//                 }
//                 className={`
//                   px-6
//                   py-2
//                   rounded
//                   shadow-sm
//                   text-xs
//                   font-semibold
//                   transition
//                   ${order.punched || loading
//                     ? "bg-slate-300 text-slate-500 cursor-not-allowed"
//                     : "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
//                   }
//                 `}
//               >
//                 {loading
//                   ? "Processing..."
//                   : order.punched
//                     ? "Already Punched"
//                     : "Order Punch"}
//               </button>

//             </div>

//           </div>

//         </div>


//         {/* =================================================
//             EDIT QUANTITY MODAL
//         ================================================= */}

//         <EditQuantityModal
//           show={showEditModal}
//           setShow={setShowEditModal}
//           editingItem={editingItem}
//           editQty={editQty}
//           setEditQty={setEditQty}
//           handleEditQuantity={
//             handleEditQuantity
//           }
//         />

//       </div>
//     </>
//   );
// }







// import { useParams } from "react-router-dom";
// import { createPortal } from "react-dom";
// import {
//   useState,
//   useMemo,
//   useEffect,
//   useRef,
// } from "react";

// import { useAuth } from "../../context/AuthContext";
// import { useCachedProducts } from "../../hooks/useCachedProducts";
// import { punchOrderToSheet } from "../../api/punchApi";
// import API from "../../api/axios";

// import MobilePageHeader from "../../components/MobilePageHeader";
// import ConfirmModal from "../../components/ConfirmModal";

// import SS_pdf_before_punch from "../../components/pdf/SS_pdf_before_punch";
// import DispatchPDF from "../../components/pdf/DispatchPDF";

// import PDFModal from "../../components/pdf/PDFModal";
// import FullPageLoader from "../../components/FullPageLoader";

// import { useVerifiedOrderDetail } from "../../hooks/useVerifiedOrderDetail";
// import CustomLoader from "../../components/CustomLoader";

// import { useCargoDetails } from "../../hooks/CRM/useCargoDetails";
// import { useGSTDetails } from "../../hooks/CRM/useGSTDetails";

// import BackButton from "../../Layout/BackButton";
// import useFuseSearch from "../../hooks/useFuseSearch";

// import { FaFilePdf, FaTrashAlt } from "react-icons/fa";
// import { Warehouse, Search, X } from "lucide-react";

// export default function CRMVerifiedDetailsPage() {
//   const { user } = useAuth();
//   const { id } = useParams();

//   const {
//     order,
//     isLoading,
//     error,
//     refetch,
//   } = useVerifiedOrderDetail(id);

//   /* =========================================================
//      BASIC STATE
//   ========================================================= */

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [selectedOrderStatus, setSelectedOrderStatus] = useState("APPROVED");
//   const [statusSaving, setStatusSaving] = useState(false);

//   /* =========================================================
//      ADD PRODUCT
//   ========================================================= */

//   const [newProduct, setNewProduct] = useState("");
//   const [newQty, setNewQty] = useState("");
//   const [newPrice, setNewPrice] = useState("");

//   const [productSearch, setProductSearch] = useState("");
//   const [productDropdownOpen, setProductDropdownOpen] = useState(false);
//   const [productHighlightIndex, setProductHighlightIndex] = useState(0);

//   const addProductInputRef = useRef(null);
//   const productDropdownRef = useRef(null);
//   const tableScrollRef = useRef(null);
//   const [duplicateItemId, setDuplicateItemId] = useState(null);
//   const [duplicateMessage, setDuplicateMessage] = useState("");
//   const [editingQtyId, setEditingQtyId] = useState(null);
//   const [editingQtyValue, setEditingQtyValue] = useState("");
//   const [productDropdownPosition, setProductDropdownPosition] = useState(null);
//   const [locallyRejected] = useState(false);

//   /* =========================================================
//      DISPATCH / PDF
//   ========================================================= */

//   const [dispatchLocation, setDispatchLocation] = useState("");

//   const [pdfModalOpen, setPdfModalOpen] = useState(false);
//   const [selectedPdfFilter, setSelectedPdfFilter] = useState("");

//   /* =========================================================
//      AUTO PUNCH
//   ========================================================= */

//   const [pendingAutoPunch, setPendingAutoPunch] = useState(false);
//   const [previousItemIds, setPreviousItemIds] = useState([]);

//   /* =========================================================
//      CARGO
//   ========================================================= */

//   const [cargoDetails, setCargoDetails] = useState({
//     cargoName: "",
//     cargoParcel: "",
//     cargoMobile: "",
//     cargoLocation: "",
//   });

//   /* =========================================================
//      DATA
//   ========================================================= */

//   const { data: allProducts = [] } = useCachedProducts();
//   const { data: cargoList = [] } = useCargoDetails();
//   const { data: gstList = [] } = useGSTDetails();

//   const isAdmin = user?.role === "ADMIN";
//   const isPunched = Boolean(order?.punched);

//   /* =========================================================
//      PRODUCT MAP
//   ========================================================= */

//   const productMap = useMemo(() => {
//     const map = new Map();
//     for (const product of allProducts) {
//       if (product?.product_id != null) {
//         map.set(product.product_id, product);
//       }
//     }
//     return map;
//   }, [allProducts]);

//   useEffect(() => {
//     if (order?.status) {
//       setSelectedOrderStatus(order.status);
//     }
//   }, [order?.status]);

//   /* =========================================================
//      CARGO MATCH
//   ========================================================= */

//   useEffect(() => {
//     if (!cargoList.length || !order?.ss_party_name) return;

//     const partyName = order.ss_party_name.toLowerCase().trim();
//     const matchedCargo = cargoList.find(
//       (cargo) => cargo.party_name?.toLowerCase().trim() === partyName
//     );

//     if (matchedCargo) {
//       setCargoDetails({
//         cargoName: matchedCargo.cargo_name || "",
//         cargoParcel: matchedCargo.parcel_size || "",
//         cargoMobile: matchedCargo.mobile_number || "",
//         cargoLocation: matchedCargo.cargo_location || "",
//       });
//     }
//   }, [cargoList, order?.ss_party_name]);

//   /* =========================================================
//      CRM CODE
//   ========================================================= */

//   const crmMapping = {
//     "Ankita Dhingra": "AD-AP",
//     "Prince Gupta": "PG-AP",
//     "Ajit Mishra": "AM-AP",
//     "Harish Sharma": "HS-AP",
//     "Simran Khanna": "SK-AP",
//     "Rahul Kumar": "RK-AP",
//     "Vivek Sharma": "VS-AP",
//     "Aarti Singh": "AS-AP",
//     "Kritika Jha": "KJ-AP",
//   };

//   const orderCode = crmMapping[order?.crm_name]
//     ? `${crmMapping[order.crm_name]}${order.id}`
//     : `${order?.crm_name || "-"} ${order?.id || ""}`;

//   /* =========================================================
//      STATUS UPDATE
//   ========================================================= */

//   const handleUpdateOrderStatus = async () => {
//     if (!order?.id || !selectedOrderStatus) return;

//     if (selectedOrderStatus === order.status) {
//       alert("Order already has this status.");
//       return;
//     }

//     const statusLabel = {
//       APPROVED: "Approved",
//       REJECTED: "Rejected",
//       HOLD: "Hold",
//     }[selectedOrderStatus];

//     const confirmed = window.confirm(
//       `Are you sure you want to change this order status to ${statusLabel}?`
//     );

//     if (!confirmed) return;

//     try {
//       setStatusSaving(true);
//       const res = await API.patch(`/final/order-status/${order.id}/`, {
//         status: selectedOrderStatus,
//       });
//       await refetch();
//       alert(res.data.message || "Order status updated successfully.");
//     } catch (err) {
//       alert(err.response?.data?.error || "Failed to update order status.");
//       setSelectedOrderStatus(order.status);
//     } finally {
//       setStatusSaving(false);
//     }
//   };

//   /* =========================================================
//      ENRICH ITEMS
//   ========================================================= */

//   const enrichedItems = useMemo(() => {
//     if (!order?.items?.length) return [];

//     const merged = order.items.map((item) => {
//       const product = productMap.get(item.product);
//       return {
//         ...item,
//         virtual_stock: product?.virtual_stock ?? null,
//         cartoon_size: product?.cartoon_size ?? "-",
//         price: product?.price ?? "-",
//         sub_category: product?.sub_category ?? "-",
//         rack_no: product?.rack_no ?? "-",
//         product_name: product?.product_name ?? item.product_name ?? "-",
//         mumbai_stock: product?.mumbai_stock ?? null,
//       };
//     });

//     return merged.sort((a, b) => {
//       const categoryCompare = (a.sub_category || "").localeCompare(
//         b.sub_category || ""
//       );
//       if (categoryCompare !== 0) return categoryCompare;
//       return (a.product_name || "").localeCompare(b.product_name || "");
//     });
//   }, [order?.items, productMap]);

//   /* =========================================================
//      ESTIMATED TOTAL & GST
//   ========================================================= */

//   const estimatedTotal = useMemo(() => {
//     const location = order?.dispatch_location || dispatchLocation || "Delhi";

//     return enrichedItems.reduce((sum, item) => {
//       const orderedQty = Number(item.quantity || 0);
//       const price = parseFloat(item.price);
//       if (Number.isNaN(price) || price <= 0) return sum;

//       const availableStock =
//         location === "Mumbai"
//           ? Number(item.mumbai_stock || 0)
//           : Number(item.virtual_stock || 0);

//       if (availableStock <= 0) return sum;
//       return sum + Math.min(orderedQty, availableStock) * price;
//     }, 0);
//   }, [enrichedItems, order?.dispatch_location, dispatchLocation]);

//   const currentGST = useMemo(() => {
//     if (!gstList.length || !order?.ss_party_name) return 0;
//     const partyName = order.ss_party_name.toLowerCase().trim();
//     const matchedGST = gstList.find(
//       (gst) => gst.party_name?.toLowerCase().trim() === partyName
//     );
//     return Number(matchedGST?.percentage || 0);
//   }, [gstList, order?.ss_party_name]);

//   const gstAmount = useMemo(
//     () => (estimatedTotal * currentGST) / 100,
//     [estimatedTotal, currentGST]
//   );

//   /* =========================================================
//      PRODUCT SEARCH
//   ========================================================= */

//   const fuseResults = useFuseSearch(allProducts, productSearch, {
//     keys: ["product_name", "sale_names"],
//     threshold: 0.3,
//   });

//   const filteredProducts = useMemo(() => {
//     if (!productSearch.trim()) return [];
//     return fuseResults.slice(0, 15);
//   }, [fuseResults, productSearch]);

//   useEffect(() => {
//     const handleOutsideClick = (event) => {
//       if (
//         productDropdownRef.current &&
//         !productDropdownRef.current.contains(event.target)
//       ) {
//         setProductDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleOutsideClick);
//     return () => document.removeEventListener("mousedown", handleOutsideClick);
//   }, []);

//   const updateProductDropdownPosition = () => {
//     const rect = addProductInputRef.current?.getBoundingClientRect();
//     if (rect) {
//       setProductDropdownPosition({
//         top: Math.max(8, rect.top - 8),
//         left: rect.left,
//         width: rect.width,
//       });
//     }
//   };

//   useEffect(() => {
//     if (!productDropdownOpen) return;
//     updateProductDropdownPosition();
//     const update = () => updateProductDropdownPosition();
//     window.addEventListener("resize", update);
//     window.addEventListener("scroll", update, true);
//     return () => {
//       window.removeEventListener("resize", update);
//       window.removeEventListener("scroll", update, true);
//     };
//   }, [productDropdownOpen, productSearch]);

//   const handleSelectProduct = (product) => {
//     if (!product) return;
//     setNewProduct(product.product_id);
//     setNewPrice(product.price || 0);
//     setNewQty(product.cartoon_size != null ? String(product.cartoon_size) : "1");
//     setProductSearch(product.product_name || "");
//     setProductDropdownOpen(false);
//     setProductHighlightIndex(0);
//   };

//   const handleProductSearchKeyDown = (event) => {
//     if (event.key === "Escape") {
//       event.preventDefault();
//       setProductDropdownOpen(false);
//       return;
//     }

//     if (!productDropdownOpen) {
//       if (event.key === "ArrowDown" || event.key === "ArrowUp") {
//         setProductDropdownOpen(true);
//       }
//       return;
//     }

//     if (!filteredProducts.length) return;

//     if (event.key === "ArrowDown") {
//       event.preventDefault();
//       setProductHighlightIndex((prev) =>
//         prev < filteredProducts.length - 1 ? prev + 1 : 0
//       );
//       return;
//     }

//     if (event.key === "ArrowUp") {
//       event.preventDefault();
//       setProductHighlightIndex((prev) =>
//         prev > 0 ? prev - 1 : filteredProducts.length - 1
//       );
//       return;
//     }

//     if (event.key === "Enter") {
//       event.preventDefault();
//       const selected = filteredProducts[productHighlightIndex];
//       if (selected) handleSelectProduct(selected);
//     }
//   };

//   /* =========================================================
//      ADD / EDIT / DELETE
//   ========================================================= */

//   const handleAddProduct = async () => {
//     const cleanQty = String(newQty ?? "").replace(/\D/g, "");
//     if (!newProduct) {
//       alert("Please select a product.");
//       addProductInputRef.current?.focus();
//       return;
//     }
//     if (!cleanQty || Number(cleanQty) <= 0) {
//       alert("Please enter a valid quantity greater than 0.");
//       return;
//     }

//     const duplicate = enrichedItems.find(
//       (item) => String(item.product) === String(newProduct)
//     );
//     if (duplicate) {
//       setDuplicateItemId(duplicate.id);
//       setDuplicateMessage(`Item already added: ${duplicate.product_name}`);
//       requestAnimationFrame(() => {
//         document
//           .getElementById(`verified-item-${duplicate.id}`)
//           ?.scrollIntoView({ behavior: "smooth", block: "center" });
//       });
//       return;
//     }

//     try {
//       setLoading(true);
//       const existingIds = order?.items?.map((item) => item.id) || [];
//       setPreviousItemIds(existingIds);
//       await API.post(`/crm/verified/${order.id}/add-item/`, {
//         product_id: newProduct,
//         quantity: cleanQty,
//       });
//       if (order.punched) setPendingAutoPunch(true);
//       await refetch();
//       setNewProduct("");
//       setNewQty("");
//       setNewPrice("");
//       setProductSearch("");
//       setProductDropdownOpen(false);
//       setProductHighlightIndex(0);
//       setDuplicateItemId(null);
//       setDuplicateMessage("");
//     } catch (err) {
//       const message = err.response?.data?.error || "Failed to add product.";
//       const matched = enrichedItems.find(
//         (item) => String(item.product) === String(newProduct)
//       );
//       if (matched && /already|duplicate|exist/i.test(message)) {
//         setDuplicateItemId(matched.id);
//         setDuplicateMessage(`Item already added: ${matched.product_name}`);
//         requestAnimationFrame(() =>
//           document
//             .getElementById(`verified-item-${matched.id}`)
//             ?.scrollIntoView({ behavior: "smooth", block: "center" })
//         );
//       } else {
//         alert(message);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const beginInlineQtyEdit = (item) => {
//     if (order.punched && !isAdmin) return;
//     setEditingQtyId(item.id);
//     setEditingQtyValue(String(item.quantity ?? ""));
//   };

//   const saveInlineQtyEdit = async (itemId) => {
//     if (editingQtyId !== itemId) return;
//     const value = String(editingQtyValue).trim();
//     setEditingQtyId(null);
//     if (!value || Number(value) <= 0 || !Number.isFinite(Number(value))) {
//       alert("Invalid quantity!");
//       return;
//     }
//     const current = enrichedItems.find((item) => item.id === itemId);
//     if (current && Number(current.quantity) === Number(value)) return;
//     await handleEditQuantity(itemId, value);
//   };

//   const handleQuantityInput = (event) => {
//     setNewQty(event.target.value.replace(/\D/g, ""));
//   };

//   const handleEditQuantity = async (itemId, qtyValue) => {
//     if (
//       qtyValue === "" ||
//       qtyValue === null ||
//       qtyValue === undefined ||
//       Number(qtyValue) <= 0 ||
//       Number.isNaN(Number(qtyValue))
//     ) {
//       alert("Invalid quantity!");
//       return;
//     }

//     try {
//       const res = await API.post(`/crm/verified/item/${itemId}/update/`, {
//         quantity: qtyValue,
//       });
//       alert(res.data.message);
//       await refetch();
//     } catch (err) {
//       alert(err.response?.data?.error || "Failed to update quantity.");
//     }
//   };

//   const handleDeleteItem = async (itemId) => {
//     if (!window.confirm("Are you sure you want to delete this item?")) return;

//     try {
//       const res = await API.delete(`/crm/verified/item/${itemId}/delete/`);
//       alert(res.data.message);
//       await refetch();
//     } catch (err) {
//       alert(err.response?.data?.error || "Failed to delete item.");
//     }
//   };

//   /* =========================================================
//      ORDER PUNCH & PDF
//   ========================================================= */

//   const handleOrderPunch = () => {
//     if (!order?.items?.length) {
//       alert("No items to punch!");
//       return;
//     }
//     setDispatchLocation("");
//     setIsModalOpen(true);
//   };

//   const confirmOrderPunch = async () => {
//     if (!order?.items?.length) return;
//     setLoading(true);
//     setIsModalOpen(false);

//     try {
//       const data = await punchOrderToSheet(order, dispatchLocation);
//       if (data.success) {
//         await refetch();
//         setSelectedPdfFilter("");
//         setPdfModalOpen(true);
//       } else {
//         alert("Error: " + data.error);
//       }
//     } catch {
//       alert("Something went wrong while punching order");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleConfirmPDF = () => {
//     setPdfModalOpen(false);
//     let filteredItems = enrichedItems;

//     if (selectedPdfFilter === "ACCESSORIES") {
//       filteredItems = enrichedItems.filter(
//         (item) =>
//           !(
//             item.sub_category?.toLowerCase().includes("battery") ||
//             item.product_name?.toLowerCase().includes("battery")
//           )
//       );
//     }

//     if (selectedPdfFilter === "BATTERY") {
//       filteredItems = enrichedItems.filter(
//         (item) =>
//           item.sub_category?.toLowerCase().includes("battery") ||
//           item.product_name?.toLowerCase().includes("battery")
//       );
//     }

//     DispatchPDF(
//       order,
//       filteredItems,
//       orderCode,
//       order.dispatch_location,
//       cargoDetails,
//       gstAmount,
//       currentGST
//     );
//   };

//   useEffect(() => {
//     if (!pendingAutoPunch || !order?.punched || !enrichedItems?.length) return;
//     const newlyAddedItem = enrichedItems.find(
//       (item) => !previousItemIds.includes(item.id)
//     );
//     if (newlyAddedItem) {
//       handleSingleRowPunch(newlyAddedItem);
//       setPendingAutoPunch(false);
//     }
//   }, [pendingAutoPunch, enrichedItems, previousItemIds]);

//   const handleSingleRowPunch = async (item) => {
//     try {
//       setLoading(true);
//       const rowLocation = order.dispatch_location || dispatchLocation || "Delhi";
//       const singleOrder = {
//         id: order.id,
//         order_id: order.order_id,
//         ss_party_name: order.ss_party_name,
//         crm_name: order.crm_name,
//         dispatch_location: rowLocation,
//         is_single_row: true,
//         items: [
//           {
//             product_name: item.product_name,
//             quantity: item.quantity,
//             id: item.id,
//           },
//         ],
//       };

//       const res = await punchOrderToSheet(singleOrder, rowLocation);
//       if (res.success) {
//         alert("Row punched successfully!");
//       } else {
//         alert("Error punching row: " + res.error);
//       }
//     } catch {
//       alert("Something went wrong while punching this row.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* =========================================================
//      LOADING / ERROR
//   ========================================================= */

//   if (isLoading) {
//     return <CustomLoader fullScreen text="Loading order details..." />;
//   }

//   if (error) {
//     return <div className="p-6 text-red-600">Error loading order</div>;
//   }

//   if (!order) {
//     return <div className="p-6 text-red-600">No order found</div>;
//   }

//   const colSpanBeforeQty = 3;
//   const colSpanAfterQtyStock = isAdmin ? 5 : 4;

//   /* =========================================================
//      UI
//   ========================================================= */

//   return (
//     <>
//       {loading && <FullPageLoader text="Processing..." />}

//       <div className="space-y-3 p-2.5 sm:p-0 pb-24">
//         {/* DISPATCH LOCATION MODAL */}
//         <ConfirmModal
//           isOpen={isModalOpen}
//           title="Select Dispatch Location"
//           message="Please select dispatch location before punching"
//           confirmText="Confirm"
//           cancelText="Cancel"
//           confirmColor="bg-blue-600 hover:bg-blue-700"
//           loading={loading}
//           onCancel={() => setIsModalOpen(false)}
//           onConfirm={confirmOrderPunch}
//           disableConfirm={!dispatchLocation}
//         >
//           <div className="mb-4 flex gap-3">
//             {["Delhi", "Mumbai"].map((loc) => (
//               <button
//                 key={loc}
//                 type="button"
//                 onClick={() => setDispatchLocation(loc)}
//                 className={`flex-1 rounded border py-2 text-sm font-medium transition ${
//                   dispatchLocation === loc
//                     ? "border-blue-600 bg-blue-600 text-white"
//                     : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//                 }`}
//               >
//                 {loc}
//               </button>
//             ))}
//           </div>
//         </ConfirmModal>

//         {/* PDF MODAL */}
//         <PDFModal
//           isOpen={pdfModalOpen}
//           onClose={() => setPdfModalOpen(false)}
//           onConfirm={handleConfirmPDF}
//           selectedFilter={selectedPdfFilter}
//           setSelectedFilter={setSelectedPdfFilter}
//           cargoDetails={cargoDetails}
//           setCargoDetails={setCargoDetails}
//           estimatedTotal={estimatedTotal}
//           gstPercentage={currentGST}
//           gstAmount={gstAmount}
//         />

//         {/* MOBILE HEADER */}
//         <MobilePageHeader title={orderCode} />

//         {/* DUPLICATE NOTICE
//         {duplicateMessage && (
//           <div className="flex items-center justify-between gap-2 rounded border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-medium text-red-700">
//             <span>{duplicateMessage}</span>
//             <button
//               type="button"
//               onClick={() => {
//                 setDuplicateMessage("");
//                 setDuplicateItemId(null);
//               }}
//               className="rounded p-0.5 hover:bg-red-100"
//               aria-label="Dismiss duplicate alert"
//             >
//               <X size={13} />
//             </button>
//           </div>
//         )} */}

//         {/* MAIN CARD */}
//         <div className="overflow-hidden rounded border border-slate-300 bg-white ">
//           {/* ALIGNED HEADER TOOLBAR */}
//           <div className="flex flex-col gap-2.5 border-b border-slate-200 bg-slate-50 px-3 py-2 lg:flex-row lg:items-center lg:justify-between">
//             {/* Left Meta */}
//             <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
//               <div className="hidden shrink-0 md:block">
//                 <BackButton />
//               </div>

//               <div className="min-w-0">
//                 <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
//                   Order Code
//                 </div>
//                 <div
//                   className="max-w-[190px] truncate text-[12px] font-bold leading-4 text-slate-800"
//                   title={orderCode}
//                 >
//                   {orderCode}
//                 </div>
//               </div>

//               <span className="hidden h-6 w-px bg-slate-200 sm:block" />

//               <div className="min-w-0">
//                 <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
//                   Order ID
//                 </div>
//                 <div
//                   className="max-w-[160px] truncate text-[11px] font-semibold leading-4 text-slate-700"
//                   title={order.order_id || "-"}
//                 >
//                   {order.order_id || "-"}
//                 </div>
//               </div>

//               <span className="hidden h-6 w-px bg-slate-200 sm:block" />

//               <div className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-slate-300 bg-white px-2 text-[10px] font-semibold text-slate-700">
//                 <Warehouse size={12} className="text-slate-500" />
//                 <span>
//                   {order.dispatch_location || dispatchLocation || "Delhi"}
//                 </span>
//               </div>

//               <span
//                 className={`inline-flex h-7 shrink-0 items-center rounded border px-2 text-[9px] font-semibold ${
//                   isPunched
//                     ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                     : "border-amber-200 bg-amber-50 text-amber-700"
//                 }`}
//               >
//                 {isPunched ? "PUNCHED" : "NOT PUNCHED"}
//               </span>

//               {locallyRejected && (
//                 <span className="inline-flex h-7 shrink-0 items-center rounded border border-red-200 bg-red-50 px-2 text-[9px] font-semibold text-red-700">
//                   REJECTED (LOCAL PREVIEW)
//                 </span>
//               )}
//             </div>

//             {/* Right Controls */}
//             <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 lg:shrink-0">
//               {/* PDF buttons: SS PDF always; Dispatch PDF only when punched */}
//               <div className="[&_button]:!h-7 [&_button]:!min-h-0 [&_button]:!py-0 [&_button]:!text-[10px]">
//                 <SS_pdf_before_punch
//                   id="verified-order-pdf-btn"
//                   order={order}
//                   items={enrichedItems}
//                 />
//               </div>

//               {isPunched && (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setSelectedPdfFilter("");
//                     setPdfModalOpen(true);
//                   }}
//                   className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100"
//                 >
//                   <FaFilePdf size={11} className="text-red-600" />
//                   Dispatch PDF
//                 </button>
//               )}

//               <span className="hidden h-5 w-px bg-slate-200 sm:block" />

//               {/* Status Select */}
//               <select
//                 value={selectedOrderStatus}
//                 onChange={(e) => setSelectedOrderStatus(e.target.value)}
//                 disabled={statusSaving}
//                 className="h-7 shrink-0 rounded border border-slate-300 bg-white px-2 text-[10px] font-semibold text-slate-700 outline-none focus:border-blue-500"
//               >
//                 <option value="APPROVED">Approved</option>
//                 <option value="REJECTED">Rejected</option>
//                 <option value="HOLD">Hold</option>
//               </select>

//               {/* Save Status */}
//               <button
//                 type="button"
//                 onClick={handleUpdateOrderStatus}
//                 disabled={
//                   statusSaving || selectedOrderStatus === order.status
//                 }
//                 className="inline-flex h-7 shrink-0 items-center rounded border border-slate-800 bg-slate-800 px-3 text-[10px] font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
//               >
//                 {statusSaving ? "Saving..." : "Update Status"}
//               </button>
//             </div>
//           </div>

//           {/* TABLE SCROLL AREA */}
//           <div ref={tableScrollRef} className="max-h-[66vh] overflow-auto">
//             <table className="w-full min-w-[1120px] border-collapse text-xs">
//               <thead className="sticky top-0 z-20 bg-slate-100 text-[10px] uppercase tracking-wide text-slate-600 shadow-sm">
//                 <tr className="text-center">
//                   <th className="sticky left-0 z-30 border border-slate-300 bg-slate-100 px-2 py-2">
//                     S.No
//                   </th>
//                   <th className="border border-slate-300 px-3 py-2">
//                     Category
//                   </th>
//                   <th className="min-w-[210px] border border-slate-300 px-3 py-2">
//                     Product
//                   </th>
//                   <th className="border border-slate-300 px-3 py-2">
//                     Qty
//                   </th>
//                   {isAdmin && (
//                     <th className="border border-slate-300 px-3 py-2">
//                       Balance
//                     </th>
//                   )}
//                   <th className="border border-slate-300 px-3 py-2">Carton</th>
//                   <th className="border border-slate-300 px-3 py-2">Price</th>
//                   <th className="border border-slate-300 bg-blue-50 px-3 py-2">
//                     Total
//                   </th>
//                   <th className="border border-slate-300 px-3 py-2">
//                     SS-Stock
//                   </th>
//                   <th className="border border-slate-300 px-3 py-2">Delhi</th>
//                   <th className="border border-slate-300 px-3 py-2">Mumbai</th>
//                   <th className="border border-slate-300 px-3 py-2">Delete</th>
//                   {isAdmin && (
//                     <th className="border border-slate-300 px-3 py-2">ID</th>
//                   )}
//                 </tr>
//               </thead>

//               <tbody>
//                 {enrichedItems.map((r, idx) => {
//                   const qty = Number(r.quantity) || 0;
//                   const price = Number(r.price) || 0;
//                   const ssStock = Number(r.ss_virtual_stock) || 0;
//                   const stock = Number(r.virtual_stock) || 0;
//                   const mumbaiStock = Number(r.mumbai_stock) || 0;
//                   const lineTotal =
//                     ssStock > 0 || (ssStock <= 0 && stock > 0)
//                       ? (qty * price).toFixed(1)
//                       : "0.0";
//                   const canEdit = isAdmin || (user?.role === "CRM" && !isPunched);

//                   return (
//                     <tr
//                       id={`verified-item-${r.id}`}
//                       key={r.id ?? idx}
//                       className={`text-center transition-colors ${
//                         duplicateItemId === r.id
//                           ? "bg-red-100 outline outline-2 outline-red-400"
//                           : "hover:bg-blue-50/50"
//                       }`}
//                     >
//                       <td className="sticky left-0 z-10 border border-slate-300 bg-slate-50 px-2 py-1 font-semibold">
//                         {idx + 1}
//                       </td>
//                       <td className="border border-slate-300 px-3 py-1">
//                         {r.sub_category || "-"}
//                       </td>
//                       <td className="border border-slate-300 px-3 py-1 text-center font-medium text-slate-800">
//                         {r.product_name || "-"}
//                       </td>
//                       <td
//                         className={`border border-slate-300 px-2 py-0 font-semibold ${
//                           canEdit
//                             ? "cursor-pointer bg-amber-50 hover:bg-amber-100"
//                             : "bg-amber-50"
//                         }`}
//                         onClick={() => canEdit && beginInlineQtyEdit(r)}
//                         title={
//                           canEdit
//                             ? "Click to edit quantity"
//                             : "CRM cannot edit after punch"
//                         }
//                       >
//                         {editingQtyId === r.id ? (
//                           <input
//                             autoFocus
//                             type="number"
//                             min="1"
//                             value={editingQtyValue}
//                             onChange={(e) => setEditingQtyValue(e.target.value)}
//                             onBlur={() => saveInlineQtyEdit(r.id)}
//                             onKeyDown={(e) => {
//                               if (e.key === "Enter") {
//                                 e.preventDefault();
//                                 e.currentTarget.blur();
//                               }
//                               if (e.key === "Escape") {
//                                 e.preventDefault();
//                                 setEditingQtyId(null);
//                               }
//                             }}
//                             className="w-20 rounded border border-blue-500 bg-white px-2 py-1 text-center outline-none ring-2 ring-blue-100"
//                           />
//                         ) : (
//                           <span className="inline-block min-w-[38px] rounded px-2 py-1">
//                             {r.quantity}
//                           </span>
//                         )}
//                       </td>
//                       {isAdmin && (
//                         <td className="border border-slate-300 bg-red-100 px-2 py-1">
//                           {r.balance ?? "-"}
//                         </td>
//                       )}
//                       <td className="border border-slate-300 px-2 py-1">
//                         {r.cartoon_size ?? "-"}
//                       </td>
//                       <td className="border border-slate-300 px-2 py-1">
//                         {price.toFixed(1)}
//                       </td>
//                       <td className="border border-slate-300 bg-blue-50 px-2 py-1 font-semibold">
//                         {lineTotal}
//                       </td>
//                       <td className="border border-slate-300 bg-rose-50 px-2 py-1">
//                         {ssStock}
//                       </td>
//                       <td className="border border-slate-300 bg-red-50 px-2 py-1">
//                         {stock}
//                       </td>
//                       <td className="border border-slate-300 bg-purple-50 px-2 py-1">
//                         {mumbaiStock}
//                       </td>
//                       <td className="border border-slate-300 ">
//                         {canEdit ? (
//                           <button
//                             type="button"
//                             onClick={() => handleDeleteItem(r.id)}
//                             className="rounded border border-red-300 px-4 py-1 text-red-600 hover:bg-red-500 hover:text-white cursor-pointer"
//                           >
//                             <FaTrashAlt/>
//                           </button>
//                         ) : (
//                           <span className="text-slate-300">—</span>
//                         )}
//                       </td>
//                       {isAdmin && (
//                         <td className="border border-slate-300 px-2 py-1">
//                           {r.id}
//                         </td>
//                       )}
//                     </tr>
//                   );
//                 })}

//                 {/* PERMANENT LAST ROW: ADD PRODUCT INLINE */}
//                 <tr className="sticky bottom-0 z-20 bg-slate-50 shadow-[0_-1px_0_rgb(203,213,225)]">
//                   <td className="sticky left-0 z-30 border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-semibold text-slate-700">
//                     {enrichedItems.length + 1}
//                   </td>

//                   <td
//                     colSpan={colSpanBeforeQty - 1}
//                     className="border border-slate-300 px-1"
//                   >
//                     <div ref={productDropdownRef} className="relative">
//                       <div className="flex h-8 items-center gap-1.5 rounded border border-slate-300 bg-white px-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
//                         <Search size={13} className="shrink-0 text-slate-400" />
//                         <input
//                           ref={addProductInputRef}
//                           value={productSearch}
//                           onChange={(e) => {
//                             setProductSearch(e.target.value);
//                             setProductHighlightIndex(0);
//                             setProductDropdownOpen(true);
//                             setNewProduct("");
//                             setNewPrice("");
//                             requestAnimationFrame(updateProductDropdownPosition);
//                           }}
//                           onFocus={() => {
//                             if (productSearch.trim()) {
//                               setProductDropdownOpen(true);
//                               requestAnimationFrame(updateProductDropdownPosition);
//                             }
//                           }}
//                           onKeyDown={handleProductSearchKeyDown}
//                           placeholder="Add New Item ..."
//                           autoComplete="off"
//                           className="w-full bg-transparent text-xs text-slate-800 outline-none"
//                         />

//                       </div>

//                       {productDropdownOpen &&
//                         productSearch.trim() &&
//                         productDropdownPosition &&
//                         createPortal(
//                           <div
//                             style={{
//                               position: "fixed",
//                               left: productDropdownPosition.left,
//                               top: productDropdownPosition.top,
//                               width: productDropdownPosition.width,
//                               transform: "translateY(-100%)",
//                             }}
//                             className="z-[99999] max-h-[min(280px,45vh)] overflow-y-auto overscroll-contain rounded border border-slate-300 bg-white shadow-xl"
//                           >
//                             {filteredProducts.length ? (
//                               filteredProducts.map((product, index) => (
//                                 <button
//                                   type="button"
//                                   key={product.product_id}
//                                   onMouseDown={(e) => e.preventDefault()}
//                                   onClick={() => handleSelectProduct(product)}
//                                   className={`flex min-h-10 w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left ${
//                                     productHighlightIndex === index
//                                       ? "bg-blue-50"
//                                       : "hover:bg-slate-50"
//                                   }`}
//                                 >
//                                   <span className="min-w-0">
//                                     <span className="block truncate text-xs font-semibold text-slate-800">
//                                       {product.product_name}
//                                     </span>
//                                     <span className="block truncate text-[10px] text-slate-400">
//                                       {product.sale_names?.[0] ||
//                                         product.product_id}
//                                     </span>
//                                   </span>
//                                   <span className="shrink-0 text-[10px] text-slate-500">
//                                     {product.cartoon_size
//                                       ? `Carton ${product.cartoon_size}`
//                                       : ""}
//                                   </span>
//                                 </button>
//                               ))
//                             ) : (
//                               <div className="px-3 py-3 text-center text-xs text-slate-400">
//                                 No products found
//                               </div>
//                             )}
//                           </div>,
//                           document.body
//                         )}
//                     </div>
//                   </td>

//                   <td className="border border-slate-300  p-1.5 text-center">
//                     <input
//                       type="text"
//                       inputMode="numeric"
//                       value={newQty}
//                       onChange={handleQuantityInput}
//                       onKeyDown={(e) => {
//                         if (e.key === "Enter") {
//                           e.preventDefault();
//                           handleAddProduct();
//                         }
//                       }}
//                       placeholder="Qty"
//                       className="h-8 w-20 rounded border border-slate-300 bg-white px-2 text-center text-xs outline-none focus:border-blue-500"
//                     />
//                   </td>


//                   <td

//                     className="border border-slate-300 bg-blue-50/50 p-1.5 text-center"
//                   >
//                     <button
//                       type="button"
//                       disabled={loading || !newProduct || !newQty}
//                       onClick={handleAddProduct}
//                       className="h-8 w-full rounded bg-emerald-600 px-3 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
//                     >
//                       {loading ? "Adding..." : "+ Add"}
//                     </button>
//                   </td>              

//                   <td
//                     colSpan={10}
//                     className="border border-slate-300 bg-slate-50 p-1.5"
//                   />
//                 </tr>
//               </tbody>
//             </table>
//           </div>

//           {/* TABLE FOOTER */}
//           <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-white px-3 py-2 text-[10px] text-slate-500">
//             <span>
//               Tip: Click quantity cell to edit · Enter saves · Esc cancels · CRM
//               edit/delete disabled after punch
//             </span>
//             <span className="font-semibold text-slate-900">
//               {enrichedItems.length} items : Total {estimatedTotal.toFixed(1)}
//             </span>
//           </div>
//         </div>

//         {/* ORDER PUNCH */}
//         <div className="mt-2 flex justify-end">
//           <button
//             type="button"
//             onClick={handleOrderPunch}
//             disabled={isPunched || loading}
//             className={`rounded px-6 py-2 text-xs font-semibold shadow-sm transition ${
//               isPunched || loading
//                 ? "cursor-not-allowed bg-slate-300 text-slate-500"
//                 : "cursor-pointer bg-blue-600 text-white hover:bg-blue-700"
//             }`}
//           >
//             {loading
//               ? "Processing..."
//               : isPunched
//                 ? "Already Punched"
//                 : "Order Punch"}
//           </button>
//         </div>
//       </div>
//     </>
//   );
// }



import { useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  useState,
  useMemo,
  useEffect,
  useRef,
} from "react";

import { useAuth } from "../../context/AuthContext";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import { punchOrderToSheet } from "../../api/punchApi";
import API from "../../api/axios";

import MobilePageHeader from "../../components/MobilePageHeader";
import ConfirmModal from "../../components/ConfirmModal";

import SS_pdf_before_punch from "../../components/pdf/SS_pdf_before_punch";
import DispatchPDF from "../../components/pdf/DispatchPDF";

import PDFModal from "../../components/pdf/PDFModal";
import FullPageLoader from "../../components/FullPageLoader";

import { useVerifiedOrderDetail } from "../../hooks/useVerifiedOrderDetail";
import CustomLoader from "../../components/CustomLoader";

import { useCargoDetails } from "../../hooks/CRM/useCargoDetails";
import { useGSTDetails } from "../../hooks/CRM/useGSTDetails";

import BackButton from "../../Layout/BackButton";
import useFuseSearch from "../../hooks/useFuseSearch";

import { FaFilePdf, FaTrashAlt } from "react-icons/fa";
import { Warehouse, Search, X, AlertCircle, RotateCcw } from "lucide-react";

export default function CRMVerifiedDetailsPage() {
  const { user } = useAuth();
  const { id } = useParams();

  const {
    order,
    isLoading,
    error,
    refetch,
  } = useVerifiedOrderDetail(id);

  /* =========================================================
     BASIC STATE
  ========================================================= */

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [restoringItemId, setRestoringItemId] = useState(null);
  const [rejectedPanelOpen, setRejectedPanelOpen] = useState(false);

  const [selectedOrderStatus, setSelectedOrderStatus] = useState("APPROVED");
  const [statusSaving, setStatusSaving] = useState(false);

  /* =========================================================
     ADD PRODUCT
  ========================================================= */

  const [newProduct, setNewProduct] = useState("");
  const [newQty, setNewQty] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const [productSearch, setProductSearch] = useState("");
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [productHighlightIndex, setProductHighlightIndex] = useState(0);

  const addProductInputRef = useRef(null);
  const productDropdownRef = useRef(null);
  const tableScrollRef = useRef(null);
  const rejectedWidgetRef = useRef(null);
  const [duplicateItemId, setDuplicateItemId] = useState(null);
  const [duplicateMessage, setDuplicateMessage] = useState("");
  const [editingQtyId, setEditingQtyId] = useState(null);
  const [editingQtyValue, setEditingQtyValue] = useState("");
  const [productDropdownPosition, setProductDropdownPosition] = useState(null);
  const [locallyRejected] = useState(false);

  /* =========================================================
     DISPATCH / PDF
  ========================================================= */

  const [dispatchLocation, setDispatchLocation] = useState("");

  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [selectedPdfFilter, setSelectedPdfFilter] = useState("");

  /* =========================================================
     AUTO PUNCH
  ========================================================= */

  const [pendingAutoPunch, setPendingAutoPunch] = useState(false);
  const [previousItemIds, setPreviousItemIds] = useState([]);

  /* =========================================================
     CARGO
  ========================================================= */

  const [cargoDetails, setCargoDetails] = useState({
    cargoName: "",
    cargoParcel: "",
    cargoMobile: "",
    cargoLocation: "",
  });

  /* =========================================================
     DATA
  ========================================================= */

  const { data: allProducts = [] } = useCachedProducts();
  const { data: cargoList = [] } = useCargoDetails();
  const { data: gstList = [] } = useGSTDetails();

  const isAdmin = user?.role === "ADMIN";
  const isPunched = Boolean(order?.punched);

  /* =========================================================
     PRODUCT MAP
  ========================================================= */

  const productMap = useMemo(() => {
    const map = new Map();
    for (const product of allProducts) {
      if (product?.product_id != null) {
        map.set(product.product_id, product);
      }
    }
    return map;
  }, [allProducts]);

  useEffect(() => {
    if (order?.status) {
      setSelectedOrderStatus(order.status);
    }
  }, [order?.status]);

  /* =========================================================
     CLOSE REJECTED POPUP ON OUTSIDE CLICK
  ========================================================= */

  useEffect(() => {
    if (!rejectedPanelOpen) return;

    const handleOutsideClick = (event) => {
      if (
        rejectedWidgetRef.current &&
        !rejectedWidgetRef.current.contains(event.target)
      ) {
        setRejectedPanelOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [rejectedPanelOpen]);

  /* =========================================================
     CARGO MATCH
  ========================================================= */

  useEffect(() => {
    if (!cargoList.length || !order?.ss_party_name) return;

    const partyName = order.ss_party_name.toLowerCase().trim();
    const matchedCargo = cargoList.find(
      (cargo) => cargo.party_name?.toLowerCase().trim() === partyName
    );

    if (matchedCargo) {
      setCargoDetails({
        cargoName: matchedCargo.cargo_name || "",
        cargoParcel: matchedCargo.parcel_size || "",
        cargoMobile: matchedCargo.mobile_number || "",
        cargoLocation: matchedCargo.cargo_location || "",
      });
    }
  }, [cargoList, order?.ss_party_name]);

  /* =========================================================
     CRM CODE
  ========================================================= */

  const crmMapping = {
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

  const orderCode = crmMapping[order?.crm_name]
    ? `${crmMapping[order.crm_name]}${order.id}`
    : `${order?.crm_name || "-"} ${order?.id || ""}`;

  /* =========================================================
     STATUS UPDATE
  ========================================================= */

  const handleUpdateOrderStatus = async () => {
    if (!order?.id || !selectedOrderStatus) return;

    if (selectedOrderStatus === order.status) {
      alert("Order already has this status.");
      return;
    }

    const statusLabel = {
      APPROVED: "Approved",
      REJECTED: "Rejected",
      HOLD: "Hold",
    }[selectedOrderStatus];

    const confirmed = window.confirm(
      `Are you sure you want to change this order status to ${statusLabel}?`
    );

    if (!confirmed) return;

    try {
      setStatusSaving(true);
      const res = await API.patch(`/final/order-status/${order.id}/`, {
        status: selectedOrderStatus,
      });
      await refetch();
      alert(res.data.message || "Order status updated successfully.");
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update order status.");
      setSelectedOrderStatus(order.status);
    } finally {
      setStatusSaving(false);
    }
  };

  /* =========================================================
     ENRICH ITEMS
  ========================================================= */

  const allEnrichedItems = useMemo(() => {
    if (!order?.items?.length) return [];

    const merged = order.items.map((item) => {
      const product = productMap.get(item.product);
      return {
        ...item,
        virtual_stock: product?.virtual_stock ?? null,
        cartoon_size: product?.cartoon_size ?? "-",
        price: product?.price ?? "-",
        sub_category: product?.sub_category ?? "-",
        rack_no: product?.rack_no ?? "-",
        product_name: product?.product_name ?? item.product_name ?? "-",
        mumbai_stock: product?.mumbai_stock ?? null,
      };
    });

    return merged.sort((a, b) => {
      const categoryCompare = (a.sub_category || "").localeCompare(
        b.sub_category || ""
      );
      if (categoryCompare !== 0) return categoryCompare;
      return (a.product_name || "").localeCompare(b.product_name || "");
    });
  }, [order?.items, productMap]);

  // Keep the existing main table, totals and PDFs limited to approved items.
  const enrichedItems = useMemo(
    () => allEnrichedItems.filter((item) => !item.is_rejected),
    [allEnrichedItems]
  );

  const rejectedItems = useMemo(
    () => allEnrichedItems.filter((item) => item.is_rejected),
    [allEnrichedItems]
  );

  useEffect(() => {
    if (rejectedItems.length === 0 && rejectedPanelOpen) {
      setRejectedPanelOpen(false);
    }
  }, [rejectedItems.length, rejectedPanelOpen]);

  /* =========================================================
     ESTIMATED TOTAL & GST
  ========================================================= */

  const estimatedTotal = useMemo(() => {
    const location = order?.dispatch_location || dispatchLocation || "Delhi";

    return enrichedItems.reduce((sum, item) => {
      const orderedQty = Number(item.quantity || 0);
      const price = parseFloat(item.price);
      if (Number.isNaN(price) || price <= 0) return sum;

      const availableStock =
        location === "Mumbai"
          ? Number(item.mumbai_stock || 0)
          : Number(item.virtual_stock || 0);

      if (availableStock <= 0) return sum;
      return sum + Math.min(orderedQty, availableStock) * price;
    }, 0);
  }, [enrichedItems, order?.dispatch_location, dispatchLocation]);

  const currentGST = useMemo(() => {
    if (!gstList.length || !order?.ss_party_name) return 0;
    const partyName = order.ss_party_name.toLowerCase().trim();
    const matchedGST = gstList.find(
      (gst) => gst.party_name?.toLowerCase().trim() === partyName
    );
    return Number(matchedGST?.percentage || 0);
  }, [gstList, order?.ss_party_name]);

  const gstAmount = useMemo(
    () => (estimatedTotal * currentGST) / 100,
    [estimatedTotal, currentGST]
  );

  /* =========================================================
     PRODUCT SEARCH
  ========================================================= */

  const fuseResults = useFuseSearch(allProducts, productSearch, {
    keys: ["product_name", "sale_names"],
    threshold: 0.3,
  });

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return [];
    return fuseResults.slice(0, 15);
  }, [fuseResults, productSearch]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        productDropdownRef.current &&
        !productDropdownRef.current.contains(event.target)
      ) {
        setProductDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);


  const updateProductDropdownPosition = () => {
    const rect = addProductInputRef.current?.getBoundingClientRect();
    if (!rect) return;

    const gap = 4;
    const maxHeight = Math.min(280, window.innerHeight * 0.45);

    const spaceBelow = window.innerHeight - rect.bottom - gap - 8;
    const spaceAbove = rect.top - gap - 8;

    // Prefer below whenever enough space is available.
    // Otherwise open above if that side has more room.
    const openBelow =
      spaceBelow >= Math.min(180, maxHeight) ||
      spaceBelow >= spaceAbove;

    const availableHeight = Math.max(
      100,
      Math.min(maxHeight, openBelow ? spaceBelow : spaceAbove)
    );

    setProductDropdownPosition({
      top: openBelow ? rect.bottom + gap : rect.top - gap,
      left: rect.left,
      width: rect.width,
      maxHeight: availableHeight,
      placement: openBelow ? "below" : "above",
    });
  };


  useEffect(() => {
    if (!productDropdownOpen) return;
    updateProductDropdownPosition();
    const update = () => updateProductDropdownPosition();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [productDropdownOpen, productSearch]);

  const handleSelectProduct = (product) => {
    if (!product) return;
    setNewProduct(product.product_id);
    setNewPrice(product.price || 0);
    setNewQty(product.cartoon_size != null ? String(product.cartoon_size) : "1");
    setProductSearch(product.product_name || "");
    setProductDropdownOpen(false);
    setProductHighlightIndex(0);
  };

  const handleProductSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setProductDropdownOpen(false);
      return;
    }

    if (!productDropdownOpen) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        setProductDropdownOpen(true);
      }
      return;
    }

    if (!filteredProducts.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setProductHighlightIndex((prev) =>
        prev < filteredProducts.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setProductHighlightIndex((prev) =>
        prev > 0 ? prev - 1 : filteredProducts.length - 1
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selected = filteredProducts[productHighlightIndex];
      if (selected) handleSelectProduct(selected);
    }
  };

  /* =========================================================
     ADD / EDIT / DELETE
  ========================================================= */

  const handleAddProduct = async () => {
    const cleanQty = String(newQty ?? "").replace(/\D/g, "");
    if (!newProduct) {
      alert("Please select a product.");
      addProductInputRef.current?.focus();
      return;
    }
    if (!cleanQty || Number(cleanQty) <= 0) {
      alert("Please enter a valid quantity greater than 0.");
      return;
    }

    const duplicate = enrichedItems.find(
      (item) => String(item.product) === String(newProduct)
    );
    if (duplicate) {
      setDuplicateItemId(duplicate.id);
      setDuplicateMessage(`Item already added: ${duplicate.product_name}`);
      requestAnimationFrame(() => {
        document
          .getElementById(`verified-item-${duplicate.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    try {
      setLoading(true);
      const existingIds = order?.items?.map((item) => item.id) || [];
      setPreviousItemIds(existingIds);
      await API.post(`/crm/verified/${order.id}/add-item/`, {
        product_id: newProduct,
        quantity: cleanQty,
      });
      if (order.punched) setPendingAutoPunch(true);
      await refetch();
      setNewProduct("");
      setNewQty("");
      setNewPrice("");
      setProductSearch("");
      setProductDropdownOpen(false);
      setProductHighlightIndex(0);
      setDuplicateItemId(null);
      setDuplicateMessage("");
    } catch (err) {
      const message = err.response?.data?.error || "Failed to add product.";
      const matched = enrichedItems.find(
        (item) => String(item.product) === String(newProduct)
      );
      if (matched && /already|duplicate|exist/i.test(message)) {
        setDuplicateItemId(matched.id);
        setDuplicateMessage(`Item already added: ${matched.product_name}`);
        requestAnimationFrame(() =>
          document
            .getElementById(`verified-item-${matched.id}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" })
        );
      } else {
        alert(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const beginInlineQtyEdit = (item) => {
    if (order.punched && !isAdmin) return;
    setEditingQtyId(item.id);
    setEditingQtyValue(String(item.quantity ?? ""));
  };

  const saveInlineQtyEdit = async (itemId) => {
    if (editingQtyId !== itemId) return;
    const value = String(editingQtyValue).trim();
    setEditingQtyId(null);
    if (!value || Number(value) <= 0 || !Number.isFinite(Number(value))) {
      alert("Invalid quantity!");
      return;
    }
    const current = enrichedItems.find((item) => item.id === itemId);
    if (current && Number(current.quantity) === Number(value)) return;
    await handleEditQuantity(itemId, value);
  };

  const handleQuantityInput = (event) => {
    setNewQty(event.target.value.replace(/\D/g, ""));
  };

  const handleEditQuantity = async (itemId, qtyValue) => {
    if (
      qtyValue === "" ||
      qtyValue === null ||
      qtyValue === undefined ||
      Number(qtyValue) <= 0 ||
      Number.isNaN(Number(qtyValue))
    ) {
      alert("Invalid quantity!");
      return;
    }

    try {
      const res = await API.post(`/crm/verified/item/${itemId}/update/`, {
        quantity: qtyValue,
      });
      alert(res.data.message);
      await refetch();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update quantity.");
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const res = await API.delete(`/crm/verified/item/${itemId}/delete/`);
      alert(res.data.message);
      await refetch();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete item.");
    }
  };

  /* =========================================================
     ORDER PUNCH & PDF
  ========================================================= */

  const handleOrderPunch = () => {
    if (!enrichedItems.length) {
      alert("No approved items to punch!");
      return;
    }
    setDispatchLocation("");
    setIsModalOpen(true);
  };

  const confirmOrderPunch = async () => {
    if (!enrichedItems.length) return;
    setLoading(true);
    setIsModalOpen(false);

    try {
      // Never send rejected products to the Google Sheet.
      const orderToPunch = {
        ...order,
        items: enrichedItems,
      };
      const data = await punchOrderToSheet(orderToPunch, dispatchLocation);
      if (data.success) {
        await refetch();
        setSelectedPdfFilter("");
        setPdfModalOpen(true);
      } else {
        alert("Error: " + data.error);
      }
    } catch {
      alert("Something went wrong while punching order");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPDF = () => {
    setPdfModalOpen(false);
    let filteredItems = enrichedItems;

    if (selectedPdfFilter === "ACCESSORIES") {
      filteredItems = enrichedItems.filter(
        (item) =>
          !(
            item.sub_category?.toLowerCase().includes("battery") ||
            item.product_name?.toLowerCase().includes("battery")
          )
      );
    }

    if (selectedPdfFilter === "BATTERY") {
      filteredItems = enrichedItems.filter(
        (item) =>
          item.sub_category?.toLowerCase().includes("battery") ||
          item.product_name?.toLowerCase().includes("battery")
      );
    }

    DispatchPDF(
      order,
      filteredItems,
      orderCode,
      order.dispatch_location,
      cargoDetails,
      gstAmount,
      currentGST
    );
  };

  useEffect(() => {
    if (!pendingAutoPunch || !order?.punched || !enrichedItems?.length) return;
    const newlyAddedItem = enrichedItems.find(
      (item) => !previousItemIds.includes(item.id)
    );
    if (newlyAddedItem) {
      handleSingleRowPunch(newlyAddedItem);
      setPendingAutoPunch(false);
    }
  }, [pendingAutoPunch, enrichedItems, previousItemIds]);

  const handleSingleRowPunch = async (item) => {
    try {
      setLoading(true);
      const rowLocation = order.dispatch_location || dispatchLocation || "Delhi";
      const singleOrder = {
        id: order.id,
        order_id: order.order_id,
        ss_party_name: order.ss_party_name,
        crm_name: order.crm_name,
        dispatch_location: rowLocation,
        is_single_row: true,
        items: [
          {
            product_name: item.product_name,
            quantity: item.quantity,
            id: item.id,
          },
        ],
      };

      const res = await punchOrderToSheet(singleOrder, rowLocation);
      if (res.success) {
        alert("Row punched successfully!");
      } else {
        alert("Error punching row: " + res.error);
      }
    } catch {
      alert("Something went wrong while punching this row.");
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     RESTORE REJECTED PRODUCT
  ========================================================= */

  const handleRestoreRejectedItem = async (item) => {
    if (!item?.id || restoringItemId !== null) return;

    const confirmed = window.confirm(
      `Are you sure you want to restore "${item.product_name}"?`
    );

    if (!confirmed) return;

    try {
      setRestoringItemId(item.id);

      await API.post(`/crm/verified/item/${item.id}/update/`, {
        is_rejected: false,
      });

      // Refresh so the product moves from Rejected to the approved table.
      await refetch();

      if (isPunched) {
        // For an already-punched order, punch only this restored row.
        // The restore remains saved even if the Sheet punch reports an error.
        await handleSingleRowPunch(item);
      } else {
        alert("Product restored successfully!");
      }
    } catch (err) {
      alert(
        err.response?.data?.error ||
        "Failed to restore product."
      );
    } finally {
      setRestoringItemId(null);
    }
  };

  /* =========================================================
     LOADING / ERROR
  ========================================================= */

  if (isLoading) {
    return <CustomLoader fullScreen text="Loading order details..." />;
  }

  if (error) {
    return <div className="p-6 text-red-600">Error loading order</div>;
  }

  if (!order) {
    return <div className="p-6 text-red-600">No order found</div>;
  }

  const colSpanBeforeQty = 3;
  const colSpanAfterQtyStock = isAdmin ? 5 : 4;
  const canEdit = isAdmin || (user?.role === "CRM" && !isPunched);

  /* =========================================================
     UI
  ========================================================= */

  return (
    <>
      {loading && <FullPageLoader text="Processing..." />}

      <div className="space-y-3 p-2.5 sm:p-0 pb-24">
        {/* DISPATCH LOCATION MODAL */}
        <ConfirmModal
          isOpen={isModalOpen}
          title="Select Dispatch Location"
          message="Please select dispatch location before punching"
          confirmText="Confirm"
          cancelText="Cancel"
          confirmColor="bg-blue-600 hover:bg-blue-700"
          loading={loading}
          onCancel={() => setIsModalOpen(false)}
          onConfirm={confirmOrderPunch}
          disableConfirm={!dispatchLocation}
        >
          <div className="mb-4 flex gap-3">
            {["Delhi", "Mumbai"].map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setDispatchLocation(loc)}
                className={`flex-1 rounded border py-2 text-sm font-medium transition ${dispatchLocation === loc
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </ConfirmModal>

        {/* PDF MODAL */}
        <PDFModal
          isOpen={pdfModalOpen}
          onClose={() => setPdfModalOpen(false)}
          onConfirm={handleConfirmPDF}
          selectedFilter={selectedPdfFilter}
          setSelectedFilter={setSelectedPdfFilter}
          cargoDetails={cargoDetails}
          setCargoDetails={setCargoDetails}
          estimatedTotal={estimatedTotal}
          gstPercentage={currentGST}
          gstAmount={gstAmount}
        />

        {/* MOBILE HEADER */}
        <MobilePageHeader title={orderCode} />

        {/* MAIN CARD */}
        <div className="overflow-hidden rounded border border-slate-300 bg-white ">
          {/* ALIGNED HEADER TOOLBAR */}
          <div className="flex flex-col gap-2.5 border-b border-slate-200 bg-slate-50 px-3 py-2 lg:flex-row lg:items-center lg:justify-between">
            {/* Left Meta */}
            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
              <div className="hidden shrink-0 md:block">
                <BackButton />
              </div>

              <div className="min-w-0">
                <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Order Code
                </div>
                <div
                  className="max-w-[190px] truncate text-[12px] font-bold leading-4 text-slate-800"
                  title={orderCode}
                >
                  {orderCode}
                </div>
              </div>

              <span className="hidden h-6 w-px bg-slate-200 sm:block" />

              <div className="min-w-0">
                <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Order ID
                </div>
                <div
                  className="max-w-[160px] truncate text-[11px] font-semibold leading-4 text-slate-700"
                  title={order.order_id || "-"}
                >
                  {order.order_id || "-"}
                </div>
              </div>

              <span className="hidden h-6 w-px bg-slate-200 sm:block" />

              <div className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-slate-300 bg-white px-2 text-[10px] font-semibold text-slate-700">
                <Warehouse size={12} className="text-slate-500" />
                <span>
                  {order.dispatch_location || dispatchLocation || "Delhi"}
                </span>
              </div>

              <span
                className={`inline-flex h-7 shrink-0 items-center rounded border px-2 text-[9px] font-semibold ${isPunched
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
              >
                {isPunched ? "PUNCHED" : "NOT PUNCHED"}
              </span>

              {locallyRejected && (
                <span className="inline-flex h-7 shrink-0 items-center rounded border border-red-200 bg-red-50 px-2 text-[9px] font-semibold text-red-700">
                  REJECTED (LOCAL PREVIEW)
                </span>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 lg:shrink-0">
              {/* PDF buttons: SS PDF always; Dispatch PDF only when punched */}
              <div className="[&_button]:!h-7 [&_button]:!min-h-0 [&_button]:!py-0 [&_button]:!text-[10px]">
                <SS_pdf_before_punch
                  id="verified-order-pdf-btn"
                  order={order}
                  items={enrichedItems}
                />
              </div>

              {isPunched && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPdfFilter("");
                    setPdfModalOpen(true);
                  }}
                  className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <FaFilePdf size={11} className="text-red-600" />
                  Dispatch PDF
                </button>
              )}
              {isAdmin && (<>
                <span className="hidden h-5 w-px bg-slate-200 sm:block" />


                <select
                  value={selectedOrderStatus}
                  onChange={(e) => setSelectedOrderStatus(e.target.value)}
                  disabled={statusSaving}
                  className="h-7 shrink-0 rounded border border-slate-300 bg-white px-2 text-[10px] font-semibold text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="HOLD">Hold</option>
                </select>


                <button
                  type="button"
                  onClick={handleUpdateOrderStatus}
                  disabled={
                    statusSaving || selectedOrderStatus === order.status
                  }
                  className="inline-flex h-7 shrink-0 items-center rounded border border-slate-800 bg-slate-800 px-3 text-[10px] font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {statusSaving ? "Saving..." : "Update Status"}
                </button>
              </>
              )}
            </div>
          </div>

          {/* TABLE SCROLL AREA */}
          <div ref={tableScrollRef} className="max-h-[66vh] overflow-auto">
            <table className="w-full min-w-[1120px] border-collapse text-xs">
              <thead className="sticky top-0 z-20 bg-slate-100 text-[10px] uppercase tracking-wide text-slate-600 shadow-sm">
                <tr className="text-center">
                  <th className="sticky left-0 z-30 border border-slate-300 bg-slate-100 px-2 py-2">
                    S.No
                  </th>
                  <th className="border border-slate-300 px-3 py-2">
                    Category
                  </th>
                  <th className="min-w-[210px] border border-slate-300 px-3 py-2">
                    Product
                  </th>
                  <th className="border border-slate-300 px-3 py-2">
                    Qty
                  </th>
                  {isAdmin && (
                    <th className="border border-slate-300 px-3 py-2">
                      Balance
                    </th>
                  )}
                  <th className="border border-slate-300 px-3 py-2">Carton</th>
                  <th className="border border-slate-300 px-3 py-2">Price</th>
                  <th className="border border-slate-300 bg-blue-50 px-3 py-2">
                    Total
                  </th>
                  <th className="border border-slate-300 px-3 py-2">
                    SS-Stock
                  </th>
                  <th className="border border-slate-300 px-3 py-2">Delhi</th>
                  <th className="border border-slate-300 px-3 py-2">Mumbai</th>
                  {canEdit ? (
                    <th className="border border-slate-300 px-3 py-2">Delete</th>)
                    : (<></>)}
                  {isAdmin && (
                    <th className="border border-slate-300 px-3 py-2">ID</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {enrichedItems.map((r, idx) => {
                  const qty = Number(r.quantity) || 0;
                  const price = Number(r.price) || 0;
                  const ssStock = Number(r.ss_virtual_stock) || 0;
                  const stock = Number(r.virtual_stock) || 0;
                  const mumbaiStock = Number(r.mumbai_stock) || 0;
                  const lineTotal =
                    ssStock > 0 || (ssStock <= 0 && stock > 0)
                      ? (qty * price).toFixed(1)
                      : "0.0";


                  return (
                    <tr
                      id={`verified-item-${r.id}`}
                      key={r.id ?? idx}
                      className={`text-center transition-colors ${duplicateItemId === r.id
                        ? "bg-red-100 outline outline-2 outline-red-400"
                        : "hover:bg-blue-50/50"
                        }`}
                    >
                      <td className="sticky left-0 z-10 border border-slate-300 bg-slate-50 px-2 py-1 font-semibold">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 px-3 py-1">
                        {r.sub_category || "-"}
                      </td>
                      <td className="border border-slate-300 px-3 py-1 text-center font-medium text-slate-800">
                        {r.product_name || "-"}
                      </td>
                      <td
                        className={`border border-slate-300 px-2 py-0 font-semibold ${canEdit
                          ? "cursor-pointer bg-amber-50 hover:bg-amber-100"
                          : "bg-amber-50"
                          }`}
                        onClick={() => canEdit && beginInlineQtyEdit(r)}
                        title={
                          canEdit
                            ? "Click to edit quantity"
                            : "CRM cannot edit after punch"
                        }
                      >
                        {editingQtyId === r.id ? (
                          <input
                            autoFocus
                            type="number"
                            min="1"
                            value={editingQtyValue}
                            onChange={(e) => setEditingQtyValue(e.target.value)}
                            onBlur={() => saveInlineQtyEdit(r.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                e.currentTarget.blur();
                              }
                              if (e.key === "Escape") {
                                e.preventDefault();
                                setEditingQtyId(null);
                              }
                            }}
                            className="w-20 rounded border border-blue-500 bg-white px-2 py-1 text-center outline-none ring-2 ring-blue-100"
                          />
                        ) : (
                          <span className="inline-block min-w-[38px] rounded px-2 py-1">
                            {r.quantity}
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="border border-slate-300 bg-red-100 px-2 py-1">
                          {r.balance ?? "-"}
                        </td>
                      )}
                      <td className="border border-slate-300 px-2 py-1">
                        {r.cartoon_size ?? "-"}
                      </td>
                      <td className="border border-slate-300 px-2 py-1">
                        {price.toFixed(1)}
                      </td>
                      <td className="border border-slate-300 bg-blue-50 px-2 py-1 font-semibold">
                        {lineTotal}
                      </td>
                      <td className="border border-slate-300 bg-rose-50 px-2 py-1">
                        {ssStock}
                      </td>
                      <td className="border border-slate-300 bg-red-50 px-2 py-1">
                        {stock}
                      </td>
                      <td className="border border-slate-300 bg-purple-50 px-2 py-1">
                        {mumbaiStock}
                      </td>
                      {canEdit ? (
                        <td className="border border-slate-300 ">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(r.id)}
                            className="rounded border border-red-300 px-4 py-1 text-red-600 hover:bg-red-500 hover:text-white cursor-pointer"
                          >
                            <FaTrashAlt />
                          </button> </td>
                      ) : (<></>)}

                      {isAdmin && (
                        <td className="border border-slate-300 px-2 py-1">
                          {r.id}
                        </td>
                      )}
                    </tr>
                  );
                })}

                {/* PERMANENT LAST ROW: ADD PRODUCT INLINE */}
                <tr className="sticky bottom-0 z-20 bg-slate-50 shadow-[0_-1px_0_rgb(203,213,225)]">
                  <td className="sticky left-0 z-30 border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-semibold text-slate-700">
                    {enrichedItems.length + 1}
                  </td>

                  <td
                    colSpan={colSpanBeforeQty - 1}
                    className="border border-slate-300 px-1"
                  >
                    <div ref={productDropdownRef} className="relative">
                      <div className="flex h-8 items-center gap-1.5 rounded border border-slate-300 bg-white px-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                        <Search size={13} className="shrink-0 text-slate-400" />
                        <input
                          ref={addProductInputRef}
                          value={productSearch}
                          onChange={(e) => {
                            setProductSearch(e.target.value);
                            setProductHighlightIndex(0);
                            setProductDropdownOpen(true);
                            setNewProduct("");
                            setNewPrice("");
                            requestAnimationFrame(updateProductDropdownPosition);
                          }}
                          onFocus={() => {
                            if (productSearch.trim()) {
                              setProductDropdownOpen(true);
                              requestAnimationFrame(updateProductDropdownPosition);
                            }
                          }}
                          onKeyDown={handleProductSearchKeyDown}
                          placeholder="Add New Item ..."
                          autoComplete="off"
                          className="w-full bg-transparent text-xs text-slate-800 outline-none"
                        />

                      </div>

                      {productDropdownOpen &&
                        productSearch.trim() &&
                        productDropdownPosition &&
                        createPortal(
                          <div

                            style={{
                              position: "fixed",
                              left: productDropdownPosition.left,
                              top: productDropdownPosition.top,
                              width: productDropdownPosition.width,
                              maxHeight: productDropdownPosition.maxHeight,
                              transform:
                                productDropdownPosition.placement === "above"
                                  ? "translateY(-100%)"
                                  : "none",
                            }}

                            className="z-[99999] max-h-[min(280px,45vh)] overflow-y-auto overscroll-contain rounded border border-slate-300 bg-white shadow-xl"
                          >
                            {filteredProducts.length ? (
                              filteredProducts.map((product, index) => (
                                <button
                                  type="button"
                                  key={product.product_id}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  onClick={() => handleSelectProduct(product)}
                                  className={`flex min-h-10 w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left ${productHighlightIndex === index
                                    ? "bg-blue-50"
                                    : "hover:bg-slate-50"
                                    }`}
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold text-slate-800">
                                      {product.product_name}
                                    </span>
                                    <span className="block truncate text-[10px] text-slate-400">
                                      {product.sale_names?.[0] }
                                    </span>
                                  </span>
                                  <span className="shrink-0 text-[10px] text-slate-500">
                                    {product.cartoon_size
                                      ? `Carton ${product.cartoon_size}`
                                      : ""}
                                  </span>
                                </button>
                              ))
                            ) : (
                              <div className="px-3 py-3 text-center text-xs text-slate-400">
                                No products found
                              </div>
                            )}
                          </div>,
                          document.body
                        )}
                    </div>
                  </td>

                  <td className="border border-slate-300  p-1.5 text-center">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={newQty}
                      onChange={handleQuantityInput}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddProduct();
                        }
                      }}
                      placeholder="Qty"
                      className="h-8 w-20 rounded border border-slate-300 bg-white px-2 text-center text-xs outline-none focus:border-blue-500"
                    />
                  </td>


                  <td

                    className="border border-slate-300 bg-blue-50/50 p-1.5 text-center"
                  >
                    <button
                      type="button"
                      disabled={loading || !newProduct || !newQty}
                      onClick={handleAddProduct}
                      className="h-8 w-full rounded bg-emerald-600 px-3 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {loading ? "Adding..." : "+ Add"}
                    </button>
                  </td>

                  <td
                    colSpan={10}
                    className="border border-slate-300 bg-slate-50 p-1.5"
                  />
                </tr>
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-white px-3 py-2 text-[10px] text-slate-500">
            <span>
              Tip: Click quantity cell to edit · Enter saves · Esc cancels · CRM
              edit/delete disabled after punch
            </span>
            <span className="font-semibold text-slate-900">
              {enrichedItems.length} items : Total {estimatedTotal.toFixed(1)}
            </span>
          </div>
        </div>

        {/* ORDER PUNCH */}
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={handleOrderPunch}
            disabled={isPunched || loading}
            className={`rounded px-6 py-2 text-xs font-semibold shadow-sm transition ${isPunched || loading
              ? "cursor-not-allowed bg-slate-300 text-slate-500"
              : "cursor-pointer bg-blue-600 text-white hover:bg-blue-700"
              }`}
          >
            {loading
              ? "Processing..."
              : isPunched
                ? "Already Punched"
                : "Order Punch"}
          </button>
        </div>

        {/* REJECTED PRODUCTS FLOATING NOTIFICATION WIDGET */}
        {rejectedItems.length > 0 && (
          <div
            ref={rejectedWidgetRef}
            className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2 sm:bottom-5 sm:left-25"
          >
            {/* Popup Panel */}
            {rejectedPanelOpen && (
              <div className="w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-xl border border-red-200 bg-white shadow-2xl">
                {/* Panel Header */}
                <div className="flex items-center justify-between gap-2 border-b border-red-100 bg-red-50 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                      <AlertCircle size={15} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-red-800">
                        Rejected Products ({rejectedItems.length})
                      </div>
                      <div className="truncate text-[10px] text-red-600">
                        Restore to move back into order
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRejectedPanelOpen(false)}
                    className="rounded-lg p-1 text-red-500 transition hover:bg-red-100 hover:text-red-700"
                    aria-label="Close rejected products panel"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Items List */}
                <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                  {rejectedItems.map((item) => {
                    const isRestoring = restoringItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition hover:bg-slate-50"
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className="truncate text-xs font-semibold text-slate-800"
                            title={item.product_name || "-"}
                          >
                            {item.product_name || "-"}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                              Qty: {item.quantity}
                            </span>
                            {item.sub_category && item.sub_category !== "-" && (
                              <span className="truncate">
                                {item.sub_category}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRestoreRejectedItem(item)}
                          disabled={restoringItemId !== null || loading}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <RotateCcw
                            size={11}
                            className={isRestoring ? "animate-spin" : ""}
                          />
                          {isRestoring ? "Restoring..." : "Restore"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Floating Toggle Button */}
            <button
              type="button"
              onClick={() => setRejectedPanelOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer ${rejectedPanelOpen
                ? "border-red-600 bg-red-600 text-white"
                : "border-red-200 bg-white text-red-700 hover:bg-red-50"
                }`}
            >
              <AlertCircle size={15} />
              <span>Rejected</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${rejectedPanelOpen
                  ? "bg-white text-red-600"
                  : "bg-red-600 text-white"
                  }`}
              >
                {rejectedItems.length}
              </span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}