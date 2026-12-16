
// import { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// import useFuseSearch from "../hooks/useFuseSearch";
// import { useAdminAllProducts } from "../hooks/useAdminAllProducts";

// import {
//   useAddProduct,
//   useUpdateProduct,
//   useToggleProductStatus,
// } from "../hooks/useProducts";

// import { toast } from "react-toastify";

// import {
//   FiChevronLeft,
//   FiChevronRight,
//   FiDownload,
//   FiEdit,
//   FiFileText,
//   FiPackage,
//   FiPower,
//   FiSearch,
//   FiUpload,
//   FiX,
//   FiSave,
//   FiTag,
//   FiDollarSign,
//   FiHash,
//   FiShield,
//   FiLayers,
//   FiMapPin,
//   FiBattery,
//   FiBox,
//   FiCheckCircle,
// } from "react-icons/fi";

// import makpower_image from "../assets/images/makpower_image.webp";

// import "react-toastify/dist/ReactToastify.css";

// import {
//   uploadProductImage,
//   uploadProductImage2,
//   downloadProductTemplate,
//   bulkUploadProducts,
//   exportProductsExcel,
// } from "../api/productApi";

// const ITEMS_PER_PAGE = 14;

// const EMPTY_FORM = {
//   product_id: "",
//   product_name: "",
//   sub_category: "",
//   product_type: "",
//   mah: "",
//   guarantee: "",
//   price: "",
//   ds_price: "",
//   dlr_price: "",
//   moq: "",
//   cartoon_size: "",
//   quantity_type: "MOQ",
//   rack_no: "",
//   live_stock: "",
//   is_active: true,
// };

// /* =========================================================
//    REUSABLE FORM FIELD
// ========================================================= */

// function ProductField({
//   label,
//   name,
//   value,
//   onChange,
//   icon: Icon,
//   type = "text",
//   placeholder = "",
//   required = false,
//   disabled = false,
//   min,
//   step,
// }) {
//   return (
//     <div className="min-w-0">
//       <label
//         htmlFor={`product-${name}`}
//         className="mb-1 block text-[11px] font-semibold text-slate-700"
//       >
//         {label}
//         {required && <span className="ml-0.5 text-red-600">*</span>}
//       </label>

//       <div className="relative">
//         {Icon && (
//           <Icon
//             size={13}
//             className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
//           />
//         )}

//         <input
//           id={`product-${name}`}
//           type={type}
//           name={name}
//           value={value ?? ""}
//           onChange={onChange}
//           placeholder={placeholder}
//           required={required}
//           disabled={disabled}
//           min={min}
//           step={step}
//           className={`
//             h-8 w-full rounded border border-slate-400
//             bg-white text-[12px] font-medium text-slate-800
//             outline-none transition
//             placeholder:text-slate-400
//             focus:border-red-500 focus:ring-2 focus:ring-red-100
//             disabled:cursor-not-allowed disabled:bg-slate-100
//             disabled:text-slate-500
//             ${Icon ? "pl-8 pr-2" : "px-2.5"}
//           `}
//         />
//       </div>
//     </div>
//   );
// }

// /* =========================================================
//    PRODUCT EDIT MODAL - SAME FILE
// ========================================================= */

// function ProductEditModel({
//   show,
//   onClose,
//   onSubmit,
//   form,
//   setForm,
//   editData,
//   isSaving,
// }) {
//   const { user } = useAuth();
//   const isAdmin = user?.role === "ADMIN";

//   useEffect(() => {
//     if (!show) return;

//     const handleKeyDown = (event) => {
//       if (event.key === "Escape" && !isSaving) {
//         onClose();
//       }
//     };

//     document.addEventListener("keydown", handleKeyDown);

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [show, onClose, isSaving]);

//   if (!show) return null;

//   const handleChange = (event) => {
//     const { name, value } = event.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   const handleActiveChange = (event) => {
//     setForm((previous) => ({
//       ...previous,
//       is_active: event.target.checked,
//     }));
//   };

//   const handleFormSubmit = (event) => {
//     event.preventDefault();

//     if (isSaving) return;

//     onSubmit(event);
//   };

//   return (
//     <div
//       className="
//         fixed inset-0 z-[100]
//         flex items-center justify-center
//         overflow-y-auto
//         bg-slate-950/60
//         p-2 sm:p-4
//       "
//       onMouseDown={(event) => {
//         if (
//           event.target === event.currentTarget &&
//           !isSaving
//         ) {
//           onClose();
//         }
//       }}
//     >
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="product-modal-title"
//         className="
//           flex w-full max-w-6xl flex-col
//           overflow-hidden rounded-lg
//           border border-slate-500
//           bg-slate-50 shadow-2xl
//           max-h-[94dvh]
//           animate-[productModalIn_0.16s_ease-out]
//         "
//       >
//         {/* HEADER */}

//         <div className="
//           flex shrink-0 items-center justify-between
//           border-b border-slate-400
//           bg-white px-3 py-2.5 sm:px-4
//         ">
//           <div className="flex min-w-0 items-center gap-2.5">
//             <div className="
//               flex h-8 w-8 shrink-0 items-center justify-center
//               rounded bg-red-600 text-white
//             ">
//               <FiPackage size={17} />
//             </div>

//             <div className="min-w-0">
//               <h2
//                 id="product-modal-title"
//                 className="text-sm font-bold text-slate-900"
//               >
//                 {editData ? "Edit Product" : "Add New Product"}
//               </h2>

//               <p className="text-[10px] text-slate-500">
//                 {editData
//                   ? "Update product details and pricing"
//                   : "Enter product information"}
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             disabled={isSaving}
//             className="
//               flex h-7 w-7 shrink-0 items-center justify-center
//               rounded border border-slate-300
//               text-slate-600 transition
//               hover:border-red-400 hover:bg-red-50 hover:text-red-600
//               disabled:cursor-not-allowed disabled:opacity-50
//             "
//             title="Close"
//           >
//             <FiX size={16} />
//           </button>
//         </div>

//         {/* FORM */}

//         <form
//           onSubmit={handleFormSubmit}
//           className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3"
//         >
//           <div className="space-y-2.5">

//             {/* BASIC INFORMATION */}

//             <section className="
//               rounded border border-slate-400
//               bg-white p-2.5 sm:p-3
//             ">
//               <div className="
//                 mb-2.5 flex items-center gap-2
//                 border-b border-slate-200 pb-2
//               ">
//                 <span className="
//                   flex h-6 w-6 items-center justify-center
//                   rounded bg-red-50 text-red-600
//                 ">
//                   <FiTag size={14} />
//                 </span>

//                 <div>
//                   <h3 className="text-xs font-bold text-slate-800">
//                     Basic Information
//                   </h3>
//                   <p className="text-[10px] text-slate-500">
//                     Product identity and category
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
//                 <ProductField
//                   label="Product ID"
//                   name="product_id"
//                   type="number"
//                   value={form.product_id}
//                   onChange={handleChange}
//                   icon={FiHash}
//                   required
//                   disabled={Boolean(editData)}
//                   placeholder="Product ID"
//                 />

//                 <ProductField
//                   label="Product Name"
//                   name="product_name"
//                   value={form.product_name}
//                   onChange={handleChange}
//                   icon={FiPackage}
//                   required
//                   placeholder="Product name"
//                 />

//                 <ProductField
//                   label="Category"
//                   name="sub_category"
//                   value={form.sub_category}
//                   onChange={handleChange}
//                   icon={FiTag}
//                   placeholder="Category"
//                 />

//                 <ProductField
//                   label="Product Type"
//                   name="product_type"
//                   value={form.product_type}
//                   onChange={handleChange}
//                   icon={FiLayers}
//                   placeholder="Product type"
//                 />

//                 <ProductField
//                   label="MAH"
//                   name="mah"
//                   value={form.mah}
//                   onChange={handleChange}
//                   icon={FiBattery}
//                   placeholder="MAH"
//                 />

//                 <ProductField
//                   label="Guarantee"
//                   name="guarantee"
//                   value={form.guarantee}
//                   onChange={handleChange}
//                   icon={FiShield}
//                   placeholder="Guarantee"
//                 />
//               </div>
//             </section>

//             {/* PRICING AND QUANTITY */}

//             <section className="
//               rounded border border-slate-400
//               bg-white p-2.5 sm:p-3
//             ">
//               <div className="
//                 mb-2.5 flex items-center gap-2
//                 border-b border-slate-200 pb-2
//               ">
//                 <span className="
//                   flex h-6 w-6 items-center justify-center
//                   rounded bg-blue-50 text-blue-700
//                 ">
//                   <FiDollarSign size={14} />
//                 </span>

//                 <div>
//                   <h3 className="text-xs font-bold text-slate-800">
//                     Pricing & Quantity
//                   </h3>
//                   <p className="text-[10px] text-slate-500">
//                     Selling prices and carton configuration
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
//                 <ProductField
//                   label="SS Price"
//                   name="price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="DS Price"
//                   name="ds_price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.ds_price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="DLR Price"
//                   name="dlr_price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.dlr_price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="MOQ"
//                   name="moq"
//                   type="number"
//                   min="1"
//                   value={form.moq}
//                   onChange={handleChange}
//                   icon={FiHash}
//                   placeholder="MOQ"
//                 />

//                 <ProductField
//                   label="Carton Size"
//                   name="cartoon_size"
//                   type="number"
//                   min="1"
//                   value={form.cartoon_size}
//                   onChange={handleChange}
//                   icon={FiBox}
//                   placeholder="Carton size"
//                 />

//                 <div>
//                   <label
//                     htmlFor="product-quantity_type"
//                     className="mb-1 block text-[11px] font-semibold text-slate-700"
//                   >
//                     Quantity Type
//                   </label>

//                   <div className="relative">
//                     <FiLayers
//                       size={13}
//                       className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
//                     />

//                     <select
//                       id="product-quantity_type"
//                       name="quantity_type"
//                       value={form.quantity_type || "MOQ"}
//                       onChange={handleChange}
//                       className="
//                         h-8 w-full appearance-none rounded
//                         border border-slate-400 bg-white
//                         pl-8 pr-7 text-[12px] font-medium
//                         text-slate-800 outline-none
//                         focus:border-red-500 focus:ring-2 focus:ring-red-100
//                       "
//                     >
//                       <option value="MOQ">MOQ</option>
//                       <option value="CARTOON">CARTOON</option>
//                     </select>

//                     <span className="
//                       pointer-events-none absolute right-2.5 top-1/2
//                       -translate-y-1/2 text-[10px] text-slate-500
//                     ">
//                       ▼
//                     </span>
//                   </div>
//                 </div>

//                 <ProductField
//                   label="Rack No"
//                   name="rack_no"
//                   value={form.rack_no}
//                   onChange={handleChange}
//                   icon={FiMapPin}
//                   placeholder="Rack number"
//                 />
//               </div>
//             </section>

//             {/* STOCK INFORMATION */}



//             {/* ADMIN STATUS */}

//             {editData && isAdmin && (
//               <section className="
//                 rounded border border-slate-400
//                 bg-white px-3 py-2.5
//               ">
//                 <div className="flex items-center justify-between gap-3">
//                   <div className="flex items-center gap-2">
//                     <span className="
//                       flex h-7 w-7 items-center justify-center
//                       rounded bg-emerald-50 text-emerald-700
//                     ">
//                       <FiCheckCircle size={15} />
//                     </span>

//                     <div>
//                       <h3 className="text-xs font-bold text-slate-800">
//                         Product Status
//                       </h3>
//                       <p className="text-[10px] text-slate-500">
//                         Control product visibility
//                       </p>
//                     </div>
//                   </div>

//                   <label className="inline-flex cursor-pointer items-center gap-2">
//                     <span className={`
//                       text-[11px] font-bold
//                       ${form.is_active ? "text-emerald-700" : "text-slate-500"}
//                     `}>
//                       {form.is_active ? "Active" : "Inactive"}
//                     </span>

//                     <input
//                       type="checkbox"
//                       checked={Boolean(form.is_active)}
//                       onChange={handleActiveChange}
//                       disabled={isSaving}
//                       className="peer sr-only"
//                     />

//                     <span className={`
//                       relative h-5 w-9 rounded-full transition
//                       ${form.is_active ? "bg-emerald-600" : "bg-slate-400"}
//                     `}>
//                       <span className={`
//                         absolute top-0.5 h-4 w-4 rounded-full
//                         bg-white shadow-sm transition
//                         ${form.is_active ? "left-[18px]" : "left-0.5"}
//                       `} />
//                     </span>
//                   </label>
//                 </div>
//               </section>
//             )}

//           </div>

//           {/* FOOTER */}

//           <div className="
//             mt-3 flex shrink-0 flex-col-reverse gap-2
//             border-t border-slate-300 pt-3
//             sm:flex-row sm:justify-end
//           ">
//             <button
//               type="button"
//               onClick={onClose}
//               disabled={isSaving}
//               className="
//                 inline-flex h-8 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white px-4 text-[12px] font-semibold
//                 text-slate-700 transition
//                 hover:bg-slate-100
//                 disabled:cursor-not-allowed disabled:opacity-50
//               "
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={isSaving}
//               className="
//                 inline-flex h-8 items-center justify-center gap-2
//                 rounded border border-red-700
//                 bg-red-600 px-4 text-[12px] font-bold
//                 text-white shadow-sm transition
//                 hover:bg-red-700
//                 disabled:cursor-not-allowed disabled:opacity-60
//               "
//             >
//               {isSaving ? (
//                 <>
//                   <span className="
//                     h-3.5 w-3.5 animate-spin rounded-full
//                     border-2 border-white/40 border-t-white
//                   " />
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   <FiSave size={13} />
//                   {editData ? "Update Product" : "Add Product"}
//                 </>
//               )}
//             </button>
//           </div>
//         </form>
//       </div>

//       <style>{`
//         @keyframes productModalIn {
//           from {
//             opacity: 0;
//             transform: translateY(8px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// /* =========================================================
//    MAIN PRODUCT PAGE
// ========================================================= */

// export default function ProductPage() {
//   const navigate = useNavigate();

//   const { data: allProducts = [], isLoading } =
//     useAdminAllProducts();

//   const [search, setSearch] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);

//   const [showModal, setShowModal] = useState(false);
//   const [editData, setEditData] = useState(null);
//   const [form, setForm] = useState(EMPTY_FORM);

//   const [uploading, setUploading] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);

//   /* MUTATIONS */

//   const { mutate: addProduct } = useAddProduct();
//   const { mutate: updateProduct } = useUpdateProduct();
//   const { mutate: toggleStatus } = useToggleProductStatus();

//   /* PRODUCTS */

//   const activeProducts = useMemo(
//     () =>
//       allProducts.filter(
//         (product) => product?.is_active === true
//       ),
//     [allProducts]
//   );

//   /* SEARCH */

//   const filteredProducts = useFuseSearch(
//     activeProducts,
//     search,
//     {
//       keys: [
//         "product_name",
//         "sub_category",
//         "product_id",
//       ],
//       threshold: 0.3,
//     }
//   );

//   const productsToShow = search
//     ? filteredProducts
//     : activeProducts;

//   /* PAGINATION */

//   const totalPages = Math.max(
//     1,
//     Math.ceil(productsToShow.length / ITEMS_PER_PAGE)
//   );

//   const safePage = Math.min(currentPage, totalPages);

//   const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
//   const endIndex = startIndex + ITEMS_PER_PAGE;

//   const paginatedProducts = productsToShow.slice(
//     startIndex,
//     endIndex
//   );

//   const paginationItems = useMemo(() => {
//     if (totalPages <= 6) {
//       return Array.from(
//         { length: totalPages },
//         (_, index) => index + 1
//       );
//     }

//     if (safePage <= 3) {
//       return [1, 2, 3, 4, "...", totalPages];
//     }

//     if (safePage >= totalPages - 2) {
//       return [
//         1,
//         "...",
//         totalPages - 3,
//         totalPages - 2,
//         totalPages - 1,
//         totalPages,
//       ];
//     }

//     return [
//       1,
//       "...",
//       safePage - 1,
//       safePage,
//       safePage + 1,
//       "...",
//       totalPages,
//     ];
//   }, [safePage, totalPages]);

//   const goToPage = (page) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//   };

//   /* MODAL */

//   const openAddModal = () => {
//     setEditData(null);
//     setForm({ ...EMPTY_FORM });
//     setShowModal(true);
//   };

//   const openEditModal = (product) => {
//     setEditData(product);
//     setForm({
//       ...EMPTY_FORM,
//       ...product,
//     });
//     setShowModal(true);
//   };

//   const closeModal = () => {
//     if (isSaving) return;
//     setShowModal(false);
//     setEditData(null);
//   };

//   /* ADD / UPDATE */

//   const handleSubmit = (event) => {
//     event.preventDefault();

//     if (isSaving) return;

//     if (!String(form.product_id ?? "").trim()) {
//       toast.error("Product ID is required");
//       return;
//     }

//     if (!String(form.product_name ?? "").trim()) {
//       toast.error("Product name is required");
//       return;
//     }

//     setIsSaving(true);

//     const callbacks = {
//       onSuccess: () => {
//         toast.success(
//           editData ? "Product updated" : "Product added"
//         );

//         setIsSaving(false);
//         setShowModal(false);
//         setEditData(null);
//         setForm({ ...EMPTY_FORM });
//       },

//       onError: (error) => {
//         console.error("Product save error:", error);

//         toast.error(
//           editData ? "Update failed" : "Add failed"
//         );

//         setIsSaving(false);
//       },
//     };

//     try {
//       if (editData) {
//         updateProduct(
//           {
//             productId: editData.product_id,
//             updatedData: form,
//           },
//           callbacks
//         );
//       } else {
//         addProduct(form, callbacks);
//       }
//     } catch (error) {
//       console.error("Product submit error:", error);
//       toast.error("Something went wrong");
//       setIsSaving(false);
//     }
//   };

//   /* IMAGE UPLOAD */

//   const handleImageUpload = async (
//     productId,
//     file,
//     type = "image"
//   ) => {
//     try {
//       let response;

//       if (type === "image") {
//         response = await uploadProductImage({
//           productId,
//           imageFile: file,
//         });
//       } else {
//         response = await uploadProductImage2({
//           productId,
//           imageFile: file,
//         });
//       }

//       toast.success(`${type} uploaded successfully`);

//       console.log(`Uploaded ${type} URL:`, response.url);
//     } catch (error) {
//       console.error("Image upload error:", error);
//       toast.error(`${type} upload failed`);
//     }
//   };

//   const handleFileChange = (event, productId, type) => {
//     const file = event.target.files?.[0];

//     if (file) {
//       handleImageUpload(productId, file, type);
//     }

//     event.target.value = "";
//   };

//   /* DOWNLOAD TEMPLATE */

//   const handleDownloadTemplate = async () => {
//     try {
//       const res = await downloadProductTemplate();

//       const url = window.URL.createObjectURL(
//         new Blob([res.data])
//       );

//       const link = document.createElement("a");

//       link.href = url;
//       link.setAttribute("download", "product_template.xlsx");

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       window.URL.revokeObjectURL(url);

//       toast.success("Template downloaded");
//     } catch (error) {
//       console.error("Template download error:", error);
//       toast.error("Failed to download template");
//     }
//   };

//   /* BULK UPLOAD */

//   const handleBulkUpload = async (event) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     setUploading(true);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const res = await bulkUploadProducts(formData);

//       toast.success(
//         `Upload Completed: ${res.data.created} Created, ${res.data.updated} Updated`
//       );
//     } catch (error) {
//       console.error("Bulk upload error:", error);
//       toast.error("Bulk upload failed");
//     } finally {
//       setUploading(false);
//       event.target.value = "";
//     }
//   };

//   /* LOADING */

//   if (isLoading) {
//     return (
//       <div className="
//         flex h-full min-h-40 items-center justify-center
//         text-xs font-medium text-slate-600
//       ">
//         <span className="
//           mr-2 h-4 w-4 animate-spin rounded-full
//           border-2 border-slate-300 border-t-red-600
//         " />
//         Loading products...
//       </div>
//     );
//   }

//   return (
//     <div className="flex h-full min-h-0 flex-col">

//       {/* HEADER */}

//       <div className="
//         mb-2 flex shrink-0 items-center justify-between gap-2
//       ">
//         <div className="flex min-w-0 items-center gap-2">
//           <div className="
//             flex h-8 w-8 shrink-0 items-center justify-center
//             rounded bg-red-600 text-white
//           ">
//             <FiPackage size={16} />
//           </div>

//           <div className="min-w-0">
//             <div className="flex flex-wrap items-center gap-2">
//               <h1 className="text-[15px] font-bold text-slate-900">
//                 Products
//               </h1>

//               <span className="
//                 rounded border border-emerald-300
//                 bg-emerald-50 px-1.5 py-0.5
//                 text-[10px] font-bold text-emerald-700
//               ">
//                 {activeProducts.length.toLocaleString()} Active
//               </span>
//             </div>

//             <p className="text-[10px] text-slate-500">
//               Product catalogue & inventory
//             </p>
//           </div>
//         </div>

//         <span className="
//           shrink-0 text-[10px] font-semibold text-slate-600
//         ">
//           {productsToShow.length.toLocaleString()} records
//         </span>
//       </div>

//       {/* TOOLBAR */}

//       <div className="
//         mb-2 flex shrink-0 flex-col gap-2
//         rounded border border-slate-300
//         bg-white p-2 
//         lg:flex-row lg:items-center lg:justify-between
//       ">
//         {/* SEARCH */}

//         <div className="relative min-w-0 lg:w-[330px]">
//           <FiSearch
//             size={14}
//             className="
//               pointer-events-none absolute left-2.5 top-1/2
//               -translate-y-1/2 text-slate-500
//             "
//           />

//           <input
//             type="text"
//             value={search}
//             placeholder="Search product, category or ID..."
//             onChange={(event) => {
//               setSearch(event.target.value);
//               setCurrentPage(1);
//             }}
//             className="
//               h-8 w-full rounded
//               border border-slate-400 bg-white
//               pl-8 pr-2 text-[12px] font-medium
//               text-slate-800 outline-none
//               placeholder:text-slate-400
//               focus:border-red-500 focus:ring-2 focus:ring-red-100
//             "
//           />
//         </div>

//         {/* ACTIONS */}

//         <div className="flex flex-wrap items-center gap-1.5">
//           <button
//             type="button"
//             onClick={openAddModal}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-red-700
//               bg-red-600 px-2.5 text-[11px]
//               font-bold text-white transition
//               hover:bg-red-700
//             "
//           >
//             <FiPackage size={13} />
//             Add Product
//           </button>

//           <button
//             type="button"
//             onClick={() => navigate("/inactive")}
//             title="View inactive products"
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-red-300
//               bg-red-50 px-2.5 text-[11px]
//               font-bold text-red-700 transition
//               hover:bg-red-100
//             "
//           >
//             <FiPower size={13} />
//             Inactive
//           </button>

//           <button
//             type="button"
//             onClick={exportProductsExcel}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-slate-400
//               bg-white px-2.5 text-[11px]
//               font-semibold text-slate-700 transition
//               hover:bg-slate-100
//             "
//           >
//             <FiDownload size={13} />
//             Export
//           </button>

//           <button
//             type="button"
//             onClick={handleDownloadTemplate}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-slate-400
//               bg-white px-2.5 text-[11px]
//               font-semibold text-slate-700 transition
//               hover:bg-slate-100
//             "
//           >
//             <FiFileText size={13} />
//             Template
//           </button>

//           <label className={`
//             inline-flex h-8 items-center gap-1.5
//             rounded border border-slate-400
//             bg-white px-2.5 text-[11px]
//             font-semibold text-slate-700 transition
//             ${uploading
//               ? "pointer-events-none opacity-50"
//               : "cursor-pointer hover:bg-slate-100"}
//           `}>
//             {uploading ? (
//               <span className="
//                 h-3 w-3 animate-spin rounded-full
//                 border-2 border-slate-300 border-t-red-600
//               " />
//             ) : (
//               <FiUpload size={13} />
//             )}

//             {uploading ? "Uploading..." : "Upload"}

//             <input
//               type="file"
//               accept=".xlsx"
//               onChange={handleBulkUpload}
//               disabled={uploading}
//               className="hidden"
//             />
//           </label>
//         </div>
//       </div>

//       {/* TABLE CARD */}

//       <div className="
//         flex min-h-0 flex-1 flex-col
//         overflow-hidden rounded
//         border border-slate-400 bg-white shadow-sm
//       ">
//         {/* TABLE HEADER */}

//         <div className="
//           flex h-8 shrink-0 items-center justify-between
//           border-b border-slate-400
//           bg-slate-100 px-2
//         ">
//           <div className="flex items-center gap-1.5">
//             <span className="h-1.5 w-1.5 rounded-full bg-red-600" />

//             <span className="text-[11px] font-bold text-slate-800">
//               Product List
//             </span>
//           </div>

//           <span className="text-[10px] font-semibold text-slate-600">
//             Page {safePage} / {totalPages}
//           </span>
//         </div>

//         {/* TABLE */}

//         <div className="
//           min-h-0 flex-1 overflow-auto
//           [scrollbar-width:thin]
//         ">
//           <table className="
//             w-full min-w-[1500px]
//             border-collapse text-[11px] text-slate-800
//           ">
//             <thead className="sticky top-0 z-30">

//               {/* GROUP HEADER */}

//               <tr className="h-7">
//                 <th
//                   colSpan={7}
//                   className="
//                     border border-slate-400 bg-slate-200
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-slate-700
//                   "
//                 >
//                   Product
//                 </th>

//                 <th
//                   colSpan={3}
//                   className="
//                     border border-red-300 bg-red-50
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-red-700
//                   "
//                 >
//                   Stock
//                 </th>

//                 <th
//                   colSpan={3}
//                   className="
//                     border border-blue-300 bg-blue-50
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-blue-700
//                   "
//                 >
//                   Price
//                 </th>

//                 <th
//                   colSpan={9}
//                   className="
//                     border border-slate-400 bg-slate-200
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-slate-700
//                   "
//                 >
//                   Details / Actions
//                 </th>
//               </tr>

//               {/* COLUMN HEADER */}

//               <tr className="h-7 bg-white">


//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   ID
//                 </th>

//                 <th className="w-15 min-w-15 border border-slate-300 px-1 text-center font-bold">
//                   Category
//                 </th>

//                 <th className="w-20 min-w-20 border border-slate-300 px-1 text-center font-bold">
//                   Name
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 bg-amber-50 px-1 text-center font-bold text-amber-800">
//                   CTN
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Guarantee
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
//                   Type
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
//                   Mah
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   Mum
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   Delhi
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   V
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   SS
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   DS
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   DLR
//                 </th>

//                 <th className="w-9 min-w-9 border  border-slate-300 px-1 text-center font-bold">
//                   MOQ
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 bg-emerald-50 px-1 text-center font-bold text-emerald-700">
//                   Rack
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Qty
//                 </th>

//                 <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
//                   Up
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Img
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   On
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Edit
//                 </th>

//                 <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
//                   Up2
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Img
//                 </th>
//               </tr>
//             </thead>

//             <tbody>
//               {paginatedProducts.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={23}
//                     className="
//                       h-32 border border-slate-300
//                       text-center text-[12px]
//                       font-medium text-slate-500
//                     "
//                   >
//                     No products found
//                   </td>
//                 </tr>
//               ) : (
//                 paginatedProducts.map((prod, index) => {
//                   const rowNumber = startIndex + index + 1;

//                   return (
//                     <tr
//                       key={prod.product_id}
//                       className="group h-7 transition-colors hover:bg-slate-50"
//                     >


//                       <td
//                         title={prod.product_id}
//                         className="
//                           truncate border border-slate-300
//                           px-1 text-center font-bold
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_id}
//                       </td>

//                       {/* CATEGORY */}

//                       <td
//                         title={prod.sub_category}
//                         className="
//                           max-w-15 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.sub_category || "—"}
//                       </td>

//                       {/* NAME */}

//                       <td
//                         title={prod.product_name}
//                         className="
//                           max-w-20 truncate border border-slate-300
//                           px-1 text-center font-semibold
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_name || "—"}
//                       </td>

//                       {/* CARTON */}

//                       <td className="
//                         border border-amber-300 bg-amber-50
//                         px-1 text-center font-bold
//                         text-amber-800 group-hover:bg-amber-100
//                       ">
//                         {prod.cartoon_size || "—"}
//                       </td>

//                       {/* GUARANTEE */}

//                       <td
//                         title={prod.guarantee}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.guarantee || "—"}
//                       </td>

//                       {/* TYPE */}

//                       <td
//                         title={prod.product_type}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_type || "—"}
//                       </td>

//                       {/* MAH */}

//                       <td className="
//                         border border border-slate-300
//                         px-1 text-center font-bold
//                         text-slate-700 
//                       ">
//                         {prod.mah || "—"}
//                       </td>

//                       {/* MUMBAI */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-bold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.mumbai_stock || 0}
//                       </td>

//                       {/* DELHI */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-bold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.live_stock || 0}
//                       </td>

//                       {/* VIRTUAL STOCK */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-extrabold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.virtual_stock || 0}
//                       </td>

//                       {/* SS PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.price ?? "—"}
//                       </td>

//                       {/* DS PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.ds_price ?? "—"}
//                       </td>

//                       {/* DLR PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.dlr_price ?? "—"}
//                       </td>

//                       {/* MOQ */}

//                       <td className="
//                         border border-slate-300 bg-slate-50
//                         px-1 text-center font-semibold
//                         text-slate-800 
//                       ">
//                         {prod.moq || "—"}
//                       </td>

//                       {/* RACK */}

//                       <td className="
//                         border border-slate-300 px-1
//                         text-center group-hover:bg-slate-100
//                       ">
//                         {prod.rack_no ? (
//                           <span className="
//                             rounded bg-emerald-50 px-1 py-0.5
//                             text-[10px] font-bold text-emerald-700
//                           ">
//                             {prod.rack_no}
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">—</span>
//                         )}
//                       </td>

//                       {/* QUANTITY TYPE */}

//                       <td
//                         title={prod.quantity_type}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.quantity_type || "—"}
//                       </td>

//                       {/* UPLOAD IMAGE */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label
//                           title="Upload image"
//                           className="
//                             inline-flex h-6 w-6 cursor-pointer
//                             items-center justify-center rounded
//                             text-red-600 hover:bg-red-50
//                           "
//                         >
//                           <FiUpload size={12} />

//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={(event) =>
//                               handleFileChange(
//                                 event,
//                                 prod.product_id,
//                                 "image"
//                               )
//                             }
//                             className="hidden"
//                           />
//                         </label>
//                       </td>

//                       {/* IMAGE */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <div className="
//                           mx-auto flex h-5 w-8 items-center
//                           justify-center overflow-hidden
//                           rounded border border-slate-300
//                           bg-slate-50
//                         ">
//                           <img
//                             src={
//                               prod?.image
//                                 ? `https://res.cloudinary.com/djyr368zj/${prod.image}`
//                                 : makpower_image
//                             }
//                             alt=""
//                             loading="lazy"
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       </td>

//                       {/* ACTIVE STATUS */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label className="
//                           relative inline-flex cursor-pointer items-center
//                         ">
//                           <input
//                             type="checkbox"
//                             checked={Boolean(prod.is_active)}
//                             onChange={() =>
//                               toggleStatus(
//                                 {
//                                   productId: prod.product_id,
//                                   isActive: !prod.is_active,
//                                 },
//                                 {
//                                   onSuccess: () =>
//                                     toast.success(
//                                       `Product ${
//                                         !prod.is_active
//                                           ? "Activated"
//                                           : "Deactivated"
//                                       }`
//                                     ),
//                                   onError: () =>
//                                     toast.error(
//                                       "Failed to update status"
//                                     ),
//                                 }
//                               )
//                             }
//                             className="peer sr-only"
//                           />

//                           <span className="
//                             h-3 w-5.5 rounded-full
//                             bg-slate-300 transition
//                             peer-checked:bg-emerald-600
//                           " />

//                           <span className="
//                             absolute left-0.5 h-2 w-2
//                             rounded-full bg-white shadow
//                             transition peer-checked:translate-x-2.5
//                           " />
//                         </label>
//                       </td>

//                       {/* EDIT */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <button
//                           type="button"
//                           title="Edit product"
//                           onClick={() => openEditModal(prod)}
//                           className="
//                             inline-flex h-6 w-6 items-center
//                             justify-center rounded
//                             text-orange-600 hover:bg-orange-50
//                           "
//                         >
//                           <FiEdit size={12} />
//                         </button>
//                       </td>

//                       {/* UPLOAD IMAGE 2 */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label
//                           title="Upload second image"
//                           className="
//                             inline-flex h-6 w-6 cursor-pointer
//                             items-center justify-center rounded
//                             text-orange-600 hover:bg-orange-50
//                           "
//                         >
//                           <FiUpload size={12} />

//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={(event) =>
//                               handleFileChange(
//                                 event,
//                                 prod.product_id,
//                                 "image2"
//                               )
//                             }
//                             className="hidden"
//                           />
//                         </label>
//                       </td>

//                       {/* IMAGE 2 */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <div className="
//                           mx-auto flex h-5 w-8 items-center
//                           justify-center overflow-hidden
//                           rounded border border-slate-300
//                           bg-slate-50
//                         ">
//                           <img
//                             src={
//                               prod?.image2
//                                 ? `https://res.cloudinary.com/djyr368zj/${prod.image2}`
//                                 : makpower_image
//                             }
//                             alt=""
//                             loading="lazy"
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* PAGINATION */}

//         <div className="
//           flex min-h-9 shrink-0 items-center
//           justify-between gap-2
//           border-t border-slate-400
//           bg-slate-100 px-2
//         ">
//           <div className="
//             text-[10px] font-medium text-slate-600
//           ">
//             {productsToShow.length > 0
//               ? `Showing ${startIndex + 1}–${Math.min(
//                   endIndex,
//                   productsToShow.length
//                 )} of ${productsToShow.length}`
//               : "No products"}
//           </div>

//           <div className="flex items-center gap-0.5">
//             {/* PREVIOUS */}

//             <button
//               type="button"
//               disabled={safePage === 1}
//               onClick={() => goToPage(safePage - 1)}
//               className="
//                 flex h-6 w-6 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white text-slate-700 transition
//                 hover:border-red-400 hover:text-red-600
//                 disabled:pointer-events-none disabled:opacity-30
//               "
//             >
//               <FiChevronLeft size={13} />
//             </button>

//             {/* PAGE NUMBERS */}

//             {paginationItems.map((item, index) =>
//               item === "..." ? (
//                 <span
//                   key={`dots-${index}`}
//                   className="
//                     flex h-6 w-4 items-center justify-center
//                     text-[11px] font-semibold text-slate-500
//                   "
//                 >
//                   ...
//                 </span>
//               ) : (
//                 <button
//                   key={item}
//                   type="button"
//                   onClick={() => goToPage(item)}
//                   className={`
//                     flex h-6 min-w-6 items-center
//                     justify-center rounded px-1
//                     text-[10px] font-bold transition
//                     ${
//                       safePage === item
//                         ? "border border-red-700 bg-red-600 text-white"
//                         : "border border-transparent text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
//                     }
//                   `}
//                 >
//                   {item}
//                 </button>
//               )
//             )}

//             {/* NEXT */}

//             <button
//               type="button"
//               disabled={safePage === totalPages}
//               onClick={() => goToPage(safePage + 1)}
//               className="
//                 flex h-6 w-6 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white text-slate-700 transition
//                 hover:border-red-400 hover:text-red-600
//                 disabled:pointer-events-none disabled:opacity-30
//               "
//             >
//               <FiChevronRight size={13} />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ADD / EDIT MODAL */}

//       <ProductEditModel
//         show={showModal}
//         onClose={closeModal}
//         onSubmit={handleSubmit}
//         form={form}
//         setForm={setForm}
//         editData={editData}
//         isSaving={isSaving}
//       />
//     </div>
//   );
// }











// import { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// import useFuseSearch from "../hooks/useFuseSearch";
// import { useAdminAllProducts } from "../hooks/useAdminAllProducts";

// import {
//   useAddProduct,
//   useUpdateProduct,
//   useToggleProductStatus,
// } from "../hooks/useProducts";

// import { toast } from "react-toastify";

// import {
//   FiChevronLeft,
//   FiChevronRight,
//   FiDownload,
//   FiEdit,
//   FiFileText,
//   FiPackage,
//   FiPower,
//   FiSearch,
//   FiUpload,
//   FiX,
//   FiSave,
//   FiTag,
//   FiDollarSign,
//   FiHash,
//   FiShield,
//   FiLayers,
//   FiMapPin,
//   FiBattery,
//   FiBox,
//   FiCheckCircle,
//   FiClock,
// } from "react-icons/fi";

// import makpower_image from "../assets/images/makpower_image.webp";

// import "react-toastify/dist/ReactToastify.css";

// import {
//   uploadProductImage,
//   uploadProductImage2,
//   downloadProductTemplate,
//   bulkUploadProducts,
//   exportProductsExcel,
//   fetchProductHistory,
// } from "../api/productApi";

// const ITEMS_PER_PAGE = 14;

// const EMPTY_FORM = {
//   product_id: "",
//   product_name: "",
//   sub_category: "",
//   product_type: "",
//   mah: "",
//   guarantee: "",
//   price: "",
//   ds_price: "",
//   dlr_price: "",
//   moq: "",
//   cartoon_size: "",
//   quantity_type: "MOQ",
//   rack_no: "",
//   live_stock: "",
//   is_active: true,
//   show_to_ss: true,
//   show_to_ds: true,
//   show_to_dlr: true,
// };

// /* =========================================================
//    REUSABLE FORM FIELD
// ========================================================= */

// function ProductField({
//   label,
//   name,
//   value,
//   onChange,
//   icon: Icon,
//   type = "text",
//   placeholder = "",
//   required = false,
//   disabled = false,
//   min,
//   step,
// }) {
//   return (
//     <div className="min-w-0">
//       <label
//         htmlFor={`product-${name}`}
//         className="mb-1 block text-[11px] font-semibold text-slate-700"
//       >
//         {label}
//         {required && <span className="ml-0.5 text-red-600">*</span>}
//       </label>

//       <div className="relative">
//         {Icon && (
//           <Icon
//             size={13}
//             className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
//           />
//         )}

//         <input
//           id={`product-${name}`}
//           type={type}
//           name={name}
//           value={value ?? ""}
//           onChange={onChange}
//           placeholder={placeholder}
//           required={required}
//           disabled={disabled}
//           min={min}
//           step={step}
//           className={`
//             h-8 w-full rounded border border-slate-400
//             bg-white text-[12px] font-medium text-slate-800
//             outline-none transition
//             placeholder:text-slate-400
//             focus:border-red-500 focus:ring-2 focus:ring-red-100
//             disabled:cursor-not-allowed disabled:bg-slate-100
//             disabled:text-slate-500
//             ${Icon ? "pl-8 pr-2" : "px-2.5"}
//           `}
//         />
//       </div>
//     </div>
//   );
// }

// /* =========================================================
//    PRODUCT EDIT MODAL - SAME FILE
// ========================================================= */

// function ProductEditModel({
//   show,
//   onClose,
//   onSubmit,
//   form,
//   setForm,
//   editData,
//   isSaving,
// }) {
//   const { user } = useAuth();
//   const isAdmin = user?.role === "ADMIN";

//   useEffect(() => {
//     if (!show) return;

//     const handleKeyDown = (event) => {
//       if (event.key === "Escape" && !isSaving) {
//         onClose();
//       }
//     };

//     document.addEventListener("keydown", handleKeyDown);

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [show, onClose, isSaving]);

//   if (!show) return null;

//   const handleChange = (event) => {
//     const { name, value } = event.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   const handleActiveChange = (event) => {
//     setForm((previous) => ({
//       ...previous,
//       is_active: event.target.checked,
//     }));
//   };

//   const handleVisibilityChange = (event) => {
//     const { name, checked } = event.target;
//     setForm((previous) => ({ ...previous, [name]: checked }));
//   };

//   const handleFormSubmit = (event) => {
//     event.preventDefault();

//     if (isSaving) return;

//     onSubmit(event);
//   };

//   return (
//     <div
//       className="
//         fixed inset-0 z-[100]
//         flex items-center justify-center
//         overflow-y-auto
//         bg-slate-950/60
//         p-2 sm:p-4
//       "
//       onMouseDown={(event) => {
//         if (
//           event.target === event.currentTarget &&
//           !isSaving
//         ) {
//           onClose();
//         }
//       }}
//     >
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="product-modal-title"
//         className="
//           flex w-full max-w-6xl flex-col
//           overflow-hidden rounded-lg
//           border border-slate-500
//           bg-slate-50 shadow-2xl
//           max-h-[94dvh]
//           animate-[productModalIn_0.16s_ease-out]
//         "
//       >
//         {/* HEADER */}

//         <div className="
//           flex shrink-0 items-center justify-between
//           border-b border-slate-400
//           bg-white px-3 py-2.5 sm:px-4
//         ">
//           <div className="flex min-w-0 items-center gap-2.5">
//             <div className="
//               flex h-8 w-8 shrink-0 items-center justify-center
//               rounded bg-red-600 text-white
//             ">
//               <FiPackage size={17} />
//             </div>

//             <div className="min-w-0">
//               <h2
//                 id="product-modal-title"
//                 className="text-sm font-bold text-slate-900"
//               >
//                 {editData ? "Edit Product" : "Add New Product"}
//               </h2>

//               <p className="text-[10px] text-slate-500">
//                 {editData
//                   ? "Update product details and pricing"
//                   : "Enter product information"}
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             disabled={isSaving}
//             className="
//               flex h-7 w-7 shrink-0 items-center justify-center
//               rounded border border-slate-300
//               text-slate-600 transition
//               hover:border-red-400 hover:bg-red-50 hover:text-red-600
//               disabled:cursor-not-allowed disabled:opacity-50
//             "
//             title="Close"
//           >
//             <FiX size={16} />
//           </button>
//         </div>

//         {/* FORM */}

//         <form
//           onSubmit={handleFormSubmit}
//           className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3"
//         >
//           <div className="space-y-2.5">

//             {/* BASIC INFORMATION */}

//             <section className="
//               rounded border border-slate-400
//               bg-white p-2.5 sm:p-3
//             ">
//               <div className="
//                 mb-2.5 flex items-center gap-2
//                 border-b border-slate-200 pb-2
//               ">
//                 <span className="
//                   flex h-6 w-6 items-center justify-center
//                   rounded bg-red-50 text-red-600
//                 ">
//                   <FiTag size={14} />
//                 </span>

//                 <div>
//                   <h3 className="text-xs font-bold text-slate-800">
//                     Basic Information
//                   </h3>
//                   <p className="text-[10px] text-slate-500">
//                     Product identity and category
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
//                 <ProductField
//                   label="Product ID"
//                   name="product_id"
//                   type="number"
//                   value={form.product_id}
//                   onChange={handleChange}
//                   icon={FiHash}
//                   required
//                   disabled={Boolean(editData)}
//                   placeholder="Product ID"
//                 />

//                 <ProductField
//                   label="Product Name"
//                   name="product_name"
//                   value={form.product_name}
//                   onChange={handleChange}
//                   icon={FiPackage}
//                   required
//                   placeholder="Product name"
//                 />

//                 <ProductField
//                   label="Category"
//                   name="sub_category"
//                   value={form.sub_category}
//                   onChange={handleChange}
//                   icon={FiTag}
//                   placeholder="Category"
//                 />

//                 <ProductField
//                   label="Product Type"
//                   name="product_type"
//                   value={form.product_type}
//                   onChange={handleChange}
//                   icon={FiLayers}
//                   placeholder="Product type"
//                 />

//                 <ProductField
//                   label="MAH"
//                   name="mah"
//                   value={form.mah}
//                   onChange={handleChange}
//                   icon={FiBattery}
//                   placeholder="MAH"
//                 />

//                 <ProductField
//                   label="Guarantee"
//                   name="guarantee"
//                   value={form.guarantee}
//                   onChange={handleChange}
//                   icon={FiShield}
//                   placeholder="Guarantee"
//                 />
//               </div>
//             </section>

//             {/* PRICING AND QUANTITY */}

//             <section className="
//               rounded border border-slate-400
//               bg-white p-2.5 sm:p-3
//             ">
//               <div className="
//                 mb-2.5 flex items-center gap-2
//                 border-b border-slate-200 pb-2
//               ">
//                 <span className="
//                   flex h-6 w-6 items-center justify-center
//                   rounded bg-blue-50 text-blue-700
//                 ">
//                   <FiDollarSign size={14} />
//                 </span>

//                 <div>
//                   <h3 className="text-xs font-bold text-slate-800">
//                     Pricing & Quantity
//                   </h3>
//                   <p className="text-[10px] text-slate-500">
//                     Selling prices and carton configuration
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
//                 <ProductField
//                   label="SS Price"
//                   name="price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="DS Price"
//                   name="ds_price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.ds_price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="DLR Price"
//                   name="dlr_price"
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={form.dlr_price}
//                   onChange={handleChange}
//                   icon={FiDollarSign}
//                   placeholder="0.00"
//                 />

//                 <ProductField
//                   label="MOQ"
//                   name="moq"
//                   type="number"
//                   min="1"
//                   value={form.moq}
//                   onChange={handleChange}
//                   icon={FiHash}
//                   placeholder="MOQ"
//                 />

//                 <ProductField
//                   label="Carton Size"
//                   name="cartoon_size"
//                   type="number"
//                   min="1"
//                   value={form.cartoon_size}
//                   onChange={handleChange}
//                   icon={FiBox}
//                   placeholder="Carton size"
//                 />

//                 <div>
//                   <label
//                     htmlFor="product-quantity_type"
//                     className="mb-1 block text-[11px] font-semibold text-slate-700"
//                   >
//                     Quantity Type
//                   </label>

//                   <div className="relative">
//                     <FiLayers
//                       size={13}
//                       className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
//                     />

//                     <select
//                       id="product-quantity_type"
//                       name="quantity_type"
//                       value={form.quantity_type || "MOQ"}
//                       onChange={handleChange}
//                       className="
//                         h-8 w-full appearance-none rounded
//                         border border-slate-400 bg-white
//                         pl-8 pr-7 text-[12px] font-medium
//                         text-slate-800 outline-none
//                         focus:border-red-500 focus:ring-2 focus:ring-red-100
//                       "
//                     >
//                       <option value="MOQ">MOQ</option>
//                       <option value="CARTOON">CARTOON</option>
//                     </select>

//                     <span className="
//                       pointer-events-none absolute right-2.5 top-1/2
//                       -translate-y-1/2 text-[10px] text-slate-500
//                     ">
//                       ▼
//                     </span>
//                   </div>
//                 </div>

//                 <ProductField
//                   label="Rack No"
//                   name="rack_no"
//                   value={form.rack_no}
//                   onChange={handleChange}
//                   icon={FiMapPin}
//                   placeholder="Rack number"
//                 />
//               </div>
//             </section>

//             {/* STOCK INFORMATION */}



//             {/* ADMIN STATUS */}

//             {editData && isAdmin && (
//               <section className="
//                 rounded border border-slate-400
//                 bg-white px-3 py-2.5
//               ">
//                 <div className="flex items-center justify-between gap-3">
//                   <div className="flex items-center gap-2">
//                     <span className="
//                       flex h-7 w-7 items-center justify-center
//                       rounded bg-emerald-50 text-emerald-700
//                     ">
//                       <FiCheckCircle size={15} />
//                     </span>

//                     <div>
//                       <h3 className="text-xs font-bold text-slate-800">
//                         Product Status
//                       </h3>
//                       <p className="text-[10px] text-slate-500">
//                         Control product visibility
//                       </p>
//                     </div>
//                   </div>

//                   <label className="inline-flex cursor-pointer items-center gap-2">
//                     <span className={`
//                       text-[11px] font-bold
//                       ${form.is_active ? "text-emerald-700" : "text-slate-500"}
//                     `}>
//                       {form.is_active ? "Active" : "Inactive"}
//                     </span>

//                     <input
//                       type="checkbox"
//                       checked={Boolean(form.is_active)}
//                       onChange={handleActiveChange}
//                       disabled={isSaving}
//                       className="peer sr-only"
//                     />

//                     <span className={`
//                       relative h-5 w-9 rounded-full transition
//                       ${form.is_active ? "bg-emerald-600" : "bg-slate-400"}
//                     `}>
//                       <span className={`
//                         absolute top-0.5 h-4 w-4 rounded-full
//                         bg-white shadow-sm transition
//                         ${form.is_active ? "left-[18px]" : "left-0.5"}
//                       `} />
//                     </span>
//                   </label>
//                 </div>
//               </section>
//             )}

//             {editData && isAdmin && (
//               <section className="rounded border border-slate-400 bg-white px-3 py-2.5">
//                 <div className="mb-2">
//                   <h3 className="text-xs font-bold text-slate-800">Role-wise Product Visibility</h3>
//                   <p className="text-[10px] text-slate-500">Active products can be hidden separately from SS, DS and DLR. CRM continues to see every active product.</p>
//                 </div>
//                 <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
//                   {[
//                     ["show_to_ss", "Show to SS"],
//                     ["show_to_ds", "Show to DS"],
//                     ["show_to_dlr", "Show to DLR"],
//                   ].map(([field, label]) => (
//                     <label key={field} className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 px-2 py-1.5 text-[11px] font-semibold text-slate-700">
//                       <input type="checkbox" name={field} checked={Boolean(form[field])} onChange={handleVisibilityChange} disabled={isSaving} className="h-3.5 w-3.5 accent-red-600" />
//                       {label}
//                       <span className={`ml-auto text-[10px] ${form[field] ? "text-emerald-700" : "text-slate-500"}`}>{form[field] ? "Visible" : "Hidden"}</span>
//                     </label>
//                   ))}
//                 </div>
//               </section>
//             )}

//           </div>

//           {/* FOOTER */}

//           <div className="
//             mt-3 flex shrink-0 flex-col-reverse gap-2
//             border-t border-slate-300 pt-3
//             sm:flex-row sm:justify-end
//           ">
//             <button
//               type="button"
//               onClick={onClose}
//               disabled={isSaving}
//               className="
//                 inline-flex h-8 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white px-4 text-[12px] font-semibold
//                 text-slate-700 transition
//                 hover:bg-slate-100
//                 disabled:cursor-not-allowed disabled:opacity-50
//               "
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={isSaving}
//               className="
//                 inline-flex h-8 items-center justify-center gap-2
//                 rounded border border-red-700
//                 bg-red-600 px-4 text-[12px] font-bold
//                 text-white shadow-sm transition
//                 hover:bg-red-700
//                 disabled:cursor-not-allowed disabled:opacity-60
//               "
//             >
//               {isSaving ? (
//                 <>
//                   <span className="
//                     h-3.5 w-3.5 animate-spin rounded-full
//                     border-2 border-white/40 border-t-white
//                   " />
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   <FiSave size={13} />
//                   {editData ? "Update Product" : "Add Product"}
//                 </>
//               )}
//             </button>
//           </div>
//         </form>
//       </div>

//       <style>{`
//         @keyframes productModalIn {
//           from {
//             opacity: 0;
//             transform: translateY(8px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// /* =========================================================
//    MAIN PRODUCT PAGE
// ========================================================= */

// export default function ProductPage() {
//   const navigate = useNavigate();

//   const { data: allProducts = [], isLoading } =
//     useAdminAllProducts();

//   const [search, setSearch] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);

//   const [showModal, setShowModal] = useState(false);
//   const [editData, setEditData] = useState(null);
//   const [form, setForm] = useState(EMPTY_FORM);

//   const [uploading, setUploading] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [historyProduct, setHistoryProduct] = useState(null);
//   const [productHistory, setProductHistory] = useState([]);
//   const [historyLoading, setHistoryLoading] = useState(false);

//   /* MUTATIONS */

//   const { mutate: addProduct } = useAddProduct();
//   const { mutate: updateProduct } = useUpdateProduct();
//   const { mutate: toggleStatus } = useToggleProductStatus();

//   /* PRODUCTS */

//   const activeProducts = useMemo(
//     () =>
//       allProducts.filter(
//         (product) => product?.is_active === true
//       ),
//     [allProducts]
//   );

//   /* SEARCH */

//   const filteredProducts = useFuseSearch(
//     activeProducts,
//     search,
//     {
//       keys: [
//         "product_name",
//         "sub_category",
//         "product_id",
//       ],
//       threshold: 0.3,
//     }
//   );

//   const productsToShow = search
//     ? filteredProducts
//     : activeProducts;

//   /* PAGINATION */

//   const totalPages = Math.max(
//     1,
//     Math.ceil(productsToShow.length / ITEMS_PER_PAGE)
//   );

//   const safePage = Math.min(currentPage, totalPages);

//   const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
//   const endIndex = startIndex + ITEMS_PER_PAGE;

//   const paginatedProducts = productsToShow.slice(
//     startIndex,
//     endIndex
//   );

//   const paginationItems = useMemo(() => {
//     if (totalPages <= 6) {
//       return Array.from(
//         { length: totalPages },
//         (_, index) => index + 1
//       );
//     }

//     if (safePage <= 3) {
//       return [1, 2, 3, 4, "...", totalPages];
//     }

//     if (safePage >= totalPages - 2) {
//       return [
//         1,
//         "...",
//         totalPages - 3,
//         totalPages - 2,
//         totalPages - 1,
//         totalPages,
//       ];
//     }

//     return [
//       1,
//       "...",
//       safePage - 1,
//       safePage,
//       safePage + 1,
//       "...",
//       totalPages,
//     ];
//   }, [safePage, totalPages]);

//   const goToPage = (page) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//   };

//   /* PRODUCT AUDIT HISTORY */

//   const openProductHistory = async (product) => {
//     setHistoryProduct(product);
//     setProductHistory([]);
//     setHistoryLoading(true);
//     try {
//       const rows = await fetchProductHistory(product.product_id);
//       setProductHistory(Array.isArray(rows) ? rows : []);
//     } catch (error) {
//       toast.error("Unable to load product history");
//       setHistoryProduct(null);
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   /* MODAL */

//   const openAddModal = () => {
//     setEditData(null);
//     setForm({ ...EMPTY_FORM });
//     setShowModal(true);
//   };

//   const openEditModal = (product) => {
//     setEditData(product);
//     setForm({
//       ...EMPTY_FORM,
//       ...product,
//     });
//     setShowModal(true);
//   };

//   const closeModal = () => {
//     if (isSaving) return;
//     setShowModal(false);
//     setEditData(null);
//   };

//   /* ADD / UPDATE */

//   const handleSubmit = (event) => {
//     event.preventDefault();

//     if (isSaving) return;

//     if (!String(form.product_id ?? "").trim()) {
//       toast.error("Product ID is required");
//       return;
//     }

//     if (!String(form.product_name ?? "").trim()) {
//       toast.error("Product name is required");
//       return;
//     }

//     setIsSaving(true);

//     const callbacks = {
//       onSuccess: () => {
//         toast.success(
//           editData ? "Product updated" : "Product added"
//         );

//         setIsSaving(false);
//         setShowModal(false);
//         setEditData(null);
//         setForm({ ...EMPTY_FORM });
//       },

//       onError: (error) => {
//         console.error("Product save error:", error);

//         toast.error(
//           editData ? "Update failed" : "Add failed"
//         );

//         setIsSaving(false);
//       },
//     };

//     try {
//       if (editData) {
//         updateProduct(
//           {
//             productId: editData.product_id,
//             updatedData: form,
//           },
//           callbacks
//         );
//       } else {
//         addProduct(form, callbacks);
//       }
//     } catch (error) {
//       console.error("Product submit error:", error);
//       toast.error("Something went wrong");
//       setIsSaving(false);
//     }
//   };

//   /* IMAGE UPLOAD */

//   const handleImageUpload = async (
//     productId,
//     file,
//     type = "image"
//   ) => {
//     try {
//       let response;

//       if (type === "image") {
//         response = await uploadProductImage({
//           productId,
//           imageFile: file,
//         });
//       } else {
//         response = await uploadProductImage2({
//           productId,
//           imageFile: file,
//         });
//       }

//       toast.success(`${type} uploaded successfully`);

//       console.log(`Uploaded ${type} URL:`, response.url);
//     } catch (error) {
//       console.error("Image upload error:", error);
//       toast.error(`${type} upload failed`);
//     }
//   };

//   const handleFileChange = (event, productId, type) => {
//     const file = event.target.files?.[0];

//     if (file) {
//       handleImageUpload(productId, file, type);
//     }

//     event.target.value = "";
//   };

//   /* DOWNLOAD TEMPLATE */

//   const handleDownloadTemplate = async () => {
//     try {
//       const res = await downloadProductTemplate();

//       const url = window.URL.createObjectURL(
//         new Blob([res.data])
//       );

//       const link = document.createElement("a");

//       link.href = url;
//       link.setAttribute("download", "product_template.xlsx");

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       window.URL.revokeObjectURL(url);

//       toast.success("Template downloaded");
//     } catch (error) {
//       console.error("Template download error:", error);
//       toast.error("Failed to download template");
//     }
//   };

//   /* BULK UPLOAD */

//   const handleBulkUpload = async (event) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     setUploading(true);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const res = await bulkUploadProducts(formData);

//       toast.success(
//         `Upload Completed: ${res.data.created} Created, ${res.data.updated} Updated`
//       );
//     } catch (error) {
//       console.error("Bulk upload error:", error);
//       toast.error("Bulk upload failed");
//     } finally {
//       setUploading(false);
//       event.target.value = "";
//     }
//   };

//   /* LOADING */

//   if (isLoading) {
//     return (
//       <div className="
//         flex h-full min-h-40 items-center justify-center
//         text-xs font-medium text-slate-600
//       ">
//         <span className="
//           mr-2 h-4 w-4 animate-spin rounded-full
//           border-2 border-slate-300 border-t-red-600
//         " />
//         Loading products...
//       </div>
//     );
//   }

//   return (
//     <div className="flex h-full min-h-0 flex-col">

//       {/* HEADER */}

//       <div className="
//         mb-2 flex shrink-0 items-center justify-between gap-2
//       ">
//         <div className="flex min-w-0 items-center gap-2">
//           <div className="
//             flex h-8 w-8 shrink-0 items-center justify-center
//             rounded bg-red-600 text-white
//           ">
//             <FiPackage size={16} />
//           </div>

//           <div className="min-w-0">
//             <div className="flex flex-wrap items-center gap-2">
//               <h1 className="text-[15px] font-bold text-slate-900">
//                 Products
//               </h1>

//               <span className="
//                 rounded border border-emerald-300
//                 bg-emerald-50 px-1.5 py-0.5
//                 text-[10px] font-bold text-emerald-700
//               ">
//                 {activeProducts.length.toLocaleString()} Active
//               </span>
//             </div>

//             <p className="text-[10px] text-slate-500">
//               Product catalogue & inventory
//             </p>
//           </div>
//         </div>

//         <span className="
//           shrink-0 text-[10px] font-semibold text-slate-600
//         ">
//           {productsToShow.length.toLocaleString()} records
//         </span>
//       </div>

//       {/* TOOLBAR */}

//       <div className="
//         mb-2 flex shrink-0 flex-col gap-2
//         rounded border border-slate-300
//         bg-white p-2 
//         lg:flex-row lg:items-center lg:justify-between
//       ">
//         {/* SEARCH */}

//         <div className="relative min-w-0 lg:w-[330px]">
//           <FiSearch
//             size={14}
//             className="
//               pointer-events-none absolute left-2.5 top-1/2
//               -translate-y-1/2 text-slate-500
//             "
//           />

//           <input
//             type="text"
//             value={search}
//             placeholder="Search product, category or ID..."
//             onChange={(event) => {
//               setSearch(event.target.value);
//               setCurrentPage(1);
//             }}
//             className="
//               h-8 w-full rounded
//               border border-slate-400 bg-white
//               pl-8 pr-2 text-[12px] font-medium
//               text-slate-800 outline-none
//               placeholder:text-slate-400
//               focus:border-red-500 focus:ring-2 focus:ring-red-100
//             "
//           />
//         </div>

//         {/* ACTIONS */}

//         <div className="flex flex-wrap items-center gap-1.5">
//           <button
//             type="button"
//             onClick={openAddModal}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-red-700
//               bg-red-600 px-2.5 text-[11px]
//               font-bold text-white transition
//               hover:bg-red-700
//             "
//           >
//             <FiPackage size={13} />
//             Add Product
//           </button>

//           <button
//             type="button"
//             onClick={() => navigate("/inactive")}
//             title="View inactive products"
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-red-300
//               bg-red-50 px-2.5 text-[11px]
//               font-bold text-red-700 transition
//               hover:bg-red-100
//             "
//           >
//             <FiPower size={13} />
//             Inactive
//           </button>

//           <button
//             type="button"
//             onClick={exportProductsExcel}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-slate-400
//               bg-white px-2.5 text-[11px]
//               font-semibold text-slate-700 transition
//               hover:bg-slate-100
//             "
//           >
//             <FiDownload size={13} />
//             Export
//           </button>

//           <button
//             type="button"
//             onClick={handleDownloadTemplate}
//             className="
//               inline-flex h-8 items-center gap-1.5
//               rounded border border-slate-400
//               bg-white px-2.5 text-[11px]
//               font-semibold text-slate-700 transition
//               hover:bg-slate-100
//             "
//           >
//             <FiFileText size={13} />
//             Template
//           </button>

//           <label className={`
//             inline-flex h-8 items-center gap-1.5
//             rounded border border-slate-400
//             bg-white px-2.5 text-[11px]
//             font-semibold text-slate-700 transition
//             ${uploading
//               ? "pointer-events-none opacity-50"
//               : "cursor-pointer hover:bg-slate-100"}
//           `}>
//             {uploading ? (
//               <span className="
//                 h-3 w-3 animate-spin rounded-full
//                 border-2 border-slate-300 border-t-red-600
//               " />
//             ) : (
//               <FiUpload size={13} />
//             )}

//             {uploading ? "Uploading..." : "Upload"}

//             <input
//               type="file"
//               accept=".xlsx"
//               onChange={handleBulkUpload}
//               disabled={uploading}
//               className="hidden"
//             />
//           </label>
//         </div>
//       </div>

//       {/* TABLE CARD */}

//       <div className="
//         flex min-h-0 flex-1 flex-col
//         overflow-hidden rounded
//         border border-slate-400 bg-white shadow-sm
//       ">
//         {/* TABLE HEADER */}

//         <div className="
//           flex h-8 shrink-0 items-center justify-between
//           border-b border-slate-400
//           bg-slate-100 px-2
//         ">
//           <div className="flex items-center gap-1.5">
//             <span className="h-1.5 w-1.5 rounded-full bg-red-600" />

//             <span className="text-[11px] font-bold text-slate-800">
//               Product List
//             </span>
//           </div>

//           <span className="text-[10px] font-semibold text-slate-600">
//             Page {safePage} / {totalPages}
//           </span>
//         </div>

//         {/* TABLE */}

//         <div className="
//           min-h-0 flex-1 overflow-auto
//           [scrollbar-width:thin]
//         ">
//           <table className="
//             w-full min-w-[1500px]
//             border-collapse text-[11px] text-slate-800
//           ">
//             <thead className="sticky top-0 z-30">

//               {/* GROUP HEADER */}

//               <tr className="h-7">
//                 <th
//                   colSpan={7}
//                   className="
//                     border border-slate-400 bg-slate-200
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-slate-700
//                   "
//                 >
//                   Product
//                 </th>

//                 <th
//                   colSpan={3}
//                   className="
//                     border border-red-300 bg-red-50
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-red-700
//                   "
//                 >
//                   Stock
//                 </th>

//                 <th
//                   colSpan={3}
//                   className="
//                     border border-blue-300 bg-blue-50
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-blue-700
//                   "
//                 >
//                   Price
//                 </th>

//                 <th
//                   colSpan={9}
//                   className="
//                     border border-slate-400 bg-slate-200
//                     px-1 text-center text-[11px]
//                     font-extrabold uppercase tracking-wide
//                     text-slate-700
//                   "
//                 >
//                   Details / Actions
//                 </th>
//               </tr>

//               {/* COLUMN HEADER */}

//               <tr className="h-7 bg-white">


//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   ID
//                 </th>

//                 <th className="w-15 min-w-15 border border-slate-300 px-1 text-center font-bold">
//                   Category
//                 </th>

//                 <th className="w-20 min-w-20 border border-slate-300 px-1 text-center font-bold">
//                   Name
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 bg-amber-50 px-1 text-center font-bold text-amber-800">
//                   CTN
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Guarantee
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
//                   Type
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
//                   Mah
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   Mum
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   Delhi
//                 </th>

//                 <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
//                   V
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   SS
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   DS
//                 </th>

//                 <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
//                   DLR
//                 </th>

//                 <th className="w-9 min-w-9 border  border-slate-300 px-1 text-center font-bold">
//                   MOQ
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 bg-emerald-50 px-1 text-center font-bold text-emerald-700">
//                   Rack
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Qty
//                 </th>

//                 <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
//                   Up
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Img
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   On
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Edit
//                 </th>

//                 <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
//                   Up2
//                 </th>

//                 <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
//                   Img
//                 </th>
//               </tr>
//             </thead>

//             <tbody>
//               {paginatedProducts.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={23}
//                     className="
//                       h-32 border border-slate-300
//                       text-center text-[12px]
//                       font-medium text-slate-500
//                     "
//                   >
//                     No products found
//                   </td>
//                 </tr>
//               ) : (
//                 paginatedProducts.map((prod, index) => {
//                   const rowNumber = startIndex + index + 1;

//                   return (
//                     <tr
//                       key={prod.product_id}
//                       className="group h-7 transition-colors hover:bg-slate-50"
//                     >


//                       <td
//                         title={prod.product_id}
//                         className="
//                           truncate border border-slate-300
//                           px-1 text-center font-bold
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_id}
//                       </td>

//                       {/* CATEGORY */}

//                       <td
//                         title={prod.sub_category}
//                         className="
//                           max-w-15 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.sub_category || "—"}
//                       </td>

//                       {/* NAME */}

//                       <td
//                         title={prod.product_name}
//                         className="
//                           max-w-20 truncate border border-slate-300
//                           px-1 text-center font-semibold
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_name || "—"}
//                       </td>

//                       {/* CARTON */}

//                       <td className="
//                         border border-amber-300 bg-amber-50
//                         px-1 text-center font-bold
//                         text-amber-800 group-hover:bg-amber-100
//                       ">
//                         {prod.cartoon_size || "—"}
//                       </td>

//                       {/* GUARANTEE */}

//                       <td
//                         title={prod.guarantee}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.guarantee || "—"}
//                       </td>

//                       {/* TYPE */}

//                       <td
//                         title={prod.product_type}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.product_type || "—"}
//                       </td>

//                       {/* MAH */}

//                       <td className="
//                         border border border-slate-300
//                         px-1 text-center font-bold
//                         text-slate-700 
//                       ">
//                         {prod.mah || "—"}
//                       </td>

//                       {/* MUMBAI */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-bold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.mumbai_stock || 0}
//                       </td>

//                       {/* DELHI */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-bold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.live_stock || 0}
//                       </td>

//                       {/* VIRTUAL STOCK */}

//                       <td className="
//                         border border-red-300 bg-red-50
//                         px-1 text-center font-extrabold
//                         text-red-700 group-hover:bg-red-100
//                       ">
//                         {prod.virtual_stock || 0}
//                       </td>

//                       {/* SS PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.price ?? "—"}
//                       </td>

//                       {/* DS PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.ds_price ?? "—"}
//                       </td>

//                       {/* DLR PRICE */}

//                       <td className="
//                         border border-blue-300 bg-blue-50
//                         px-1 text-center font-bold
//                         text-blue-700 group-hover:bg-blue-100
//                       ">
//                         {prod.dlr_price ?? "—"}
//                       </td>

//                       {/* MOQ */}

//                       <td className="
//                         border border-slate-300 bg-slate-50
//                         px-1 text-center font-semibold
//                         text-slate-800 
//                       ">
//                         {prod.moq || "—"}
//                       </td>

//                       {/* RACK */}

//                       <td className="
//                         border border-slate-300 px-1
//                         text-center group-hover:bg-slate-100
//                       ">
//                         {prod.rack_no ? (
//                           <span className="
//                             rounded bg-emerald-50 px-1 py-0.5
//                             text-[10px] font-bold text-emerald-700
//                           ">
//                             {prod.rack_no}
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">—</span>
//                         )}
//                       </td>

//                       {/* QUANTITY TYPE */}

//                       <td
//                         title={prod.quantity_type}
//                         className="
//                           max-w-9 truncate border border-slate-300
//                           px-1 text-center font-medium
//                           group-hover:bg-slate-100
//                         "
//                       >
//                         {prod.quantity_type || "—"}
//                       </td>

//                       {/* UPLOAD IMAGE */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label
//                           title="Upload image"
//                           className="
//                             inline-flex h-6 w-6 cursor-pointer
//                             items-center justify-center rounded
//                             text-red-600 hover:bg-red-50
//                           "
//                         >
//                           <FiUpload size={12} />

//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={(event) =>
//                               handleFileChange(
//                                 event,
//                                 prod.product_id,
//                                 "image"
//                               )
//                             }
//                             className="hidden"
//                           />
//                         </label>
//                       </td>

//                       {/* IMAGE */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <div className="
//                           mx-auto flex h-5 w-8 items-center
//                           justify-center overflow-hidden
//                           rounded border border-slate-300
//                           bg-slate-50
//                         ">
//                           <img
//                             src={
//                               prod?.image
//                                 ? `https://res.cloudinary.com/djyr368zj/${prod.image}`
//                                 : makpower_image
//                             }
//                             alt=""
//                             loading="lazy"
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       </td>

//                       {/* ACTIVE STATUS */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label className="
//                           relative inline-flex cursor-pointer items-center
//                         ">
//                           <input
//                             type="checkbox"
//                             checked={Boolean(prod.is_active)}
//                             onChange={() =>
//                               toggleStatus(
//                                 {
//                                   productId: prod.product_id,
//                                   isActive: !prod.is_active,
//                                 },
//                                 {
//                                   onSuccess: () =>
//                                     toast.success(
//                                       `Product ${
//                                         !prod.is_active
//                                           ? "Activated"
//                                           : "Deactivated"
//                                       }`
//                                     ),
//                                   onError: () =>
//                                     toast.error(
//                                       "Failed to update status"
//                                     ),
//                                 }
//                               )
//                             }
//                             className="peer sr-only"
//                           />

//                           <span className="
//                             h-3 w-5.5 rounded-full
//                             bg-slate-300 transition
//                             peer-checked:bg-emerald-600
//                           " />

//                           <span className="
//                             absolute left-0.5 h-2 w-2
//                             rounded-full bg-white shadow
//                             transition peer-checked:translate-x-2.5
//                           " />
//                         </label>
//                       </td>

//                       {/* EDIT */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <div className="inline-flex items-center justify-center gap-0.5">
//                           <button type="button" title="Product change history" onClick={() => openProductHistory(prod)} className="inline-flex h-6 w-6 items-center justify-center rounded text-blue-600 hover:bg-blue-50">
//                             <FiClock size={12} />
//                           </button>
//                           <button type="button" title="Edit product" onClick={() => openEditModal(prod)} className="inline-flex h-6 w-6 items-center justify-center rounded text-orange-600 hover:bg-orange-50">
//                             <FiEdit size={12} />
//                           </button>
//                         </div>
//                       </td>

//                       {/* UPLOAD IMAGE 2 */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <label
//                           title="Upload second image"
//                           className="
//                             inline-flex h-6 w-6 cursor-pointer
//                             items-center justify-center rounded
//                             text-orange-600 hover:bg-orange-50
//                           "
//                         >
//                           <FiUpload size={12} />

//                           <input
//                             type="file"
//                             accept="image/*"
//                             onChange={(event) =>
//                               handleFileChange(
//                                 event,
//                                 prod.product_id,
//                                 "image2"
//                               )
//                             }
//                             className="hidden"
//                           />
//                         </label>
//                       </td>

//                       {/* IMAGE 2 */}

//                       <td className="
//                         border border-slate-300 px-0.5
//                         text-center group-hover:bg-slate-100
//                       ">
//                         <div className="
//                           mx-auto flex h-5 w-8 items-center
//                           justify-center overflow-hidden
//                           rounded border border-slate-300
//                           bg-slate-50
//                         ">
//                           <img
//                             src={
//                               prod?.image2
//                                 ? `https://res.cloudinary.com/djyr368zj/${prod.image2}`
//                                 : makpower_image
//                             }
//                             alt=""
//                             loading="lazy"
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* PAGINATION */}

//         <div className="
//           flex min-h-9 shrink-0 items-center
//           justify-between gap-2
//           border-t border-slate-400
//           bg-slate-100 px-2
//         ">
//           <div className="
//             text-[10px] font-medium text-slate-600
//           ">
//             {productsToShow.length > 0
//               ? `Showing ${startIndex + 1}–${Math.min(
//                   endIndex,
//                   productsToShow.length
//                 )} of ${productsToShow.length}`
//               : "No products"}
//           </div>

//           <div className="flex items-center gap-0.5">
//             {/* PREVIOUS */}

//             <button
//               type="button"
//               disabled={safePage === 1}
//               onClick={() => goToPage(safePage - 1)}
//               className="
//                 flex h-6 w-6 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white text-slate-700 transition
//                 hover:border-red-400 hover:text-red-600
//                 disabled:pointer-events-none disabled:opacity-30
//               "
//             >
//               <FiChevronLeft size={13} />
//             </button>

//             {/* PAGE NUMBERS */}

//             {paginationItems.map((item, index) =>
//               item === "..." ? (
//                 <span
//                   key={`dots-${index}`}
//                   className="
//                     flex h-6 w-4 items-center justify-center
//                     text-[11px] font-semibold text-slate-500
//                   "
//                 >
//                   ...
//                 </span>
//               ) : (
//                 <button
//                   key={item}
//                   type="button"
//                   onClick={() => goToPage(item)}
//                   className={`
//                     flex h-6 min-w-6 items-center
//                     justify-center rounded px-1
//                     text-[10px] font-bold transition
//                     ${
//                       safePage === item
//                         ? "border border-red-700 bg-red-600 text-white"
//                         : "border border-transparent text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
//                     }
//                   `}
//                 >
//                   {item}
//                 </button>
//               )
//             )}

//             {/* NEXT */}

//             <button
//               type="button"
//               disabled={safePage === totalPages}
//               onClick={() => goToPage(safePage + 1)}
//               className="
//                 flex h-6 w-6 items-center justify-center
//                 rounded border border-slate-400
//                 bg-white text-slate-700 transition
//                 hover:border-red-400 hover:text-red-600
//                 disabled:pointer-events-none disabled:opacity-30
//               "
//             >
//               <FiChevronRight size={13} />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ADD / EDIT MODAL */}

//       {historyProduct && (
//         <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-2 sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setHistoryProduct(null); }}>
//           <section role="dialog" aria-modal="true" className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-md border border-slate-400 bg-white shadow-2xl">
//             <header className="flex items-center justify-between border-b border-slate-300 px-3 py-2">
//               <div><h2 className="text-sm font-bold text-slate-900">Product History</h2><p className="text-[10px] text-slate-500">{historyProduct.product_id} · {historyProduct.product_name}</p></div>
//               <button type="button" onClick={() => setHistoryProduct(null)} className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-slate-600 hover:bg-slate-100"><FiX size={14} /></button>
//             </header>
//             <div className="min-h-0 flex-1 overflow-y-auto p-3">
//               {historyLoading ? <p className="py-8 text-center text-xs text-slate-500">Loading history…</p> : productHistory.length === 0 ? <p className="py-8 text-center text-xs text-slate-500">No audit history recorded yet. New changes will appear here.</p> : (
//                 <div className="space-y-2">
//                   {productHistory.map((entry) => (
//                     <article key={entry.id} className="rounded border border-slate-200 p-2.5">
//                       <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] font-bold text-slate-800">{entry.action}</span><span className="text-[10px] text-slate-500">{entry.changed_at ? new Date(entry.changed_at).toLocaleString() : ""}</span></div>
//                       <p className="mt-0.5 text-[10px] text-slate-500">{entry.changed_by_name || entry.changed_by_user_id || "System"}{entry.changed_by_role ? ` · ${entry.changed_by_role}` : ""}</p>
//                       <div className="mt-2 space-y-1">
//                         {(entry.changed_fields || []).map((field) => (
//                           <div key={field} className="grid grid-cols-[minmax(90px,0.8fr)_1fr_1fr] gap-2 border-t border-slate-100 pt-1 text-[10px]">
//                             <span className="font-semibold text-slate-600">{field.replaceAll("_", " ")}</span>
//                             <span className="break-all text-slate-500">{String(entry.before_data?.[field] ?? "—")}</span>
//                             <span className="break-all font-semibold text-slate-800">{String(entry.after_data?.[field] ?? "—")}</span>
//                           </div>
//                         ))}
//                       </div>
//                     </article>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </section>
//         </div>
//       )}

//       <ProductEditModel
//         show={showModal}
//         onClose={closeModal}
//         onSubmit={handleSubmit}
//         form={form}
//         setForm={setForm}
//         editData={editData}
//         isSaving={isSaving}
//       />
//     </div>
//   );
// }





import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import useFuseSearch from "../hooks/useFuseSearch";
import { useAdminAllProducts } from "../hooks/useAdminAllProducts";

import {
  useAddProduct,
  useUpdateProduct,
  useToggleProductStatus,
} from "../hooks/useProducts";

import { toast } from "react-toastify";

import {
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiEdit,
  FiFileText,
  FiPackage,
  FiPower,
  FiSearch,
  FiUpload,
  FiX,
  FiSave,
  FiTag,
  FiDollarSign,
  FiHash,
  FiShield,
  FiLayers,
  FiMapPin,
  FiBattery,
  FiBox,
  FiCheckCircle,
  FiClock,
} from "react-icons/fi";

import makpower_image from "../assets/images/makpower_image.webp";

import "react-toastify/dist/ReactToastify.css";

import {
  uploadProductImage,
  uploadProductImage2,
  downloadProductTemplate,
  bulkUploadProducts,
  exportProductsExcel,
  fetchProductHistory,
} from "../api/productApi";

const ITEMS_PER_PAGE = 14;

const EMPTY_FORM = {
  product_id: "",
  product_name: "",
  sub_category: "",
  product_type: "",
  mah: "",
  guarantee: "",
  price: "",
  ds_price: "",
  dlr_price: "",
  moq: "",
  new_launch: "",
  top_selling: "",
  cartoon_size: "",
  quantity_type: "MOQ",
  rack_no: "",
  live_stock: "",
  is_active: true,
  show_to_ss: true,
  show_to_ds: true,
  show_to_dlr: true,
};

/* =========================================================
   REUSABLE FORM FIELD
========================================================= */

function ProductField({
  label,
  name,
  value,
  onChange,
  icon: Icon,
  type = "text",
  placeholder = "",
  required = false,
  disabled = false,
  min,
  step,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={`product-${name}`}
        className="mb-1 block text-[11px] font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={13}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
        )}

        <input
          id={`product-${name}`}
          type={type}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          min={min}
          step={step}
          className={`
            h-8 w-full rounded border border-slate-400
            bg-white text-[12px] font-medium text-slate-800
            outline-none transition
            placeholder:text-slate-400
            focus:border-red-500 focus:ring-2 focus:ring-red-100
            disabled:cursor-not-allowed disabled:bg-slate-100
            disabled:text-slate-500
            ${Icon ? "pl-8 pr-2" : "px-2.5"}
          `}
        />
      </div>
    </div>
  );
}

/* =========================================================
   PRODUCT EDIT MODAL - SAME FILE
========================================================= */

function ProductEditModel({
  show,
  onClose,
  onSubmit,
  form,
  setForm,
  editData,
  isSaving,
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!show) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [show, onClose, isSaving]);

  if (!show) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleActiveChange = (event) => {
    setForm((previous) => ({
      ...previous,
      is_active: event.target.checked,
    }));
  };

  const handleVisibilityChange = (event) => {
    const { name, checked } = event.target;
    setForm((previous) => ({ ...previous, [name]: checked }));
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();

    if (isSaving) return;

    onSubmit(event);
  };

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        overflow-y-auto
        bg-slate-950/60
        p-2 sm:p-4
      "
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSaving
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="
          flex w-full max-w-6xl flex-col
          overflow-hidden rounded-lg
          border border-slate-500
          bg-slate-50 shadow-2xl
          max-h-[94dvh]
          animate-[productModalIn_0.16s_ease-out]
        "
      >
        {/* HEADER */}

        <div className="
          flex shrink-0 items-center justify-between
          border-b border-slate-400
          bg-white px-3 py-2.5 sm:px-4
        ">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="
              flex h-8 w-8 shrink-0 items-center justify-center
              rounded bg-red-600 text-white
            ">
              <FiPackage size={17} />
            </div>

            <div className="min-w-0">
              <h2
                id="product-modal-title"
                className="text-sm font-bold text-slate-900"
              >
                {editData ? "Edit Product" : "Add New Product"}
              </h2>

              <p className="text-[10px] text-slate-500">
                {editData
                  ? "Update product details and pricing"
                  : "Enter product information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="
              flex h-7 w-7 shrink-0 items-center justify-center
              rounded border border-slate-300
              text-slate-600 transition
              hover:border-red-400 hover:bg-red-50 hover:text-red-600
              disabled:cursor-not-allowed disabled:opacity-50
            "
            title="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleFormSubmit}
          className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3"
        >
          <div className="space-y-2.5">

            {/* BASIC INFORMATION */}

            <section className="
              rounded border border-slate-400
              bg-white p-2.5 sm:p-3
            ">
              <div className="
                mb-2.5 flex items-center gap-2
                border-b border-slate-200 pb-2
              ">
                <span className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-red-50 text-red-600
                ">
                  <FiTag size={14} />
                </span>

                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    Basic Information
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Product identity and category
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                <ProductField
                  label="Product ID"
                  name="product_id"
                  type="number"
                  value={form.product_id}
                  onChange={handleChange}
                  icon={FiHash}
                  required
                  disabled={Boolean(editData)}
                  placeholder="Product ID"
                />

                <ProductField
                  label="Product Name"
                  name="product_name"
                  value={form.product_name}
                  onChange={handleChange}
                  icon={FiPackage}
                  required
                  placeholder="Product name"
                />

                <ProductField
                  label="Category"
                  name="sub_category"
                  value={form.sub_category}
                  onChange={handleChange}
                  icon={FiTag}
                  placeholder="Category"
                />

                <ProductField
                  label="Product Type"
                  name="product_type"
                  value={form.product_type}
                  onChange={handleChange}
                  icon={FiLayers}
                  placeholder="Product type"
                />

                <ProductField
                  label="MAH"
                  name="mah"
                  value={form.mah}
                  onChange={handleChange}
                  icon={FiBattery}
                  placeholder="MAH"
                />

                <ProductField
                  label="Guarantee"
                  name="guarantee"
                  value={form.guarantee}
                  onChange={handleChange}
                  icon={FiShield}
                  placeholder="Guarantee"
                />
              </div>
            </section>

            {/* PRICING AND QUANTITY */}

            <section className="
              rounded border border-slate-400
              bg-white p-2.5 sm:p-3
            ">
              <div className="
                mb-2.5 flex items-center gap-2
                border-b border-slate-200 pb-2
              ">
                <span className="
                  flex h-6 w-6 items-center justify-center
                  rounded bg-blue-50 text-blue-700
                ">
                  <FiDollarSign size={14} />
                </span>

                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    Pricing & Quantity
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Selling prices and carton configuration
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                <ProductField
                  label="SS Price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  icon={FiDollarSign}
                  placeholder="0.00"
                />

                <ProductField
                  label="DS Price"
                  name="ds_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.ds_price}
                  onChange={handleChange}
                  icon={FiDollarSign}
                  placeholder="0.00"
                />

                <ProductField
                  label="DLR Price"
                  name="dlr_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.dlr_price}
                  onChange={handleChange}
                  icon={FiDollarSign}
                  placeholder="0.00"
                />

                <ProductField
                  label="MOQ"
                  name="moq"
                  type="number"
                  min="1"
                  value={form.moq}
                  onChange={handleChange}
                  icon={FiHash}
                  placeholder="MOQ"
                />

                <ProductField
                  label="New Launch"
                  name="new_launch"
                  type="number"
                  min="0"
                  step="1"
                  value={form.new_launch}
                  onChange={handleChange}
                  icon={FiTag}
                  placeholder="Optional number"
                />

                <ProductField
                  label="Top Selling"
                  name="top_selling"
                  type="number"
                  min="0"
                  step="1"
                  value={form.top_selling}
                  onChange={handleChange}
                  icon={FiTag}
                  placeholder="Optional number"
                />

                <ProductField
                  label="Carton Size"
                  name="cartoon_size"
                  type="number"
                  min="1"
                  value={form.cartoon_size}
                  onChange={handleChange}
                  icon={FiBox}
                  placeholder="Carton size"
                />

                <div>
                  <label
                    htmlFor="product-quantity_type"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Quantity Type
                  </label>

                  <div className="relative">
                    <FiLayers
                      size={13}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <select
                      id="product-quantity_type"
                      name="quantity_type"
                      value={form.quantity_type || "MOQ"}
                      onChange={handleChange}
                      className="
                        h-8 w-full appearance-none rounded
                        border border-slate-400 bg-white
                        pl-8 pr-7 text-[12px] font-medium
                        text-slate-800 outline-none
                        focus:border-red-500 focus:ring-2 focus:ring-red-100
                      "
                    >
                      <option value="MOQ">MOQ</option>
                      <option value="CARTOON">CARTOON</option>
                    </select>

                    <span className="
                      pointer-events-none absolute right-2.5 top-1/2
                      -translate-y-1/2 text-[10px] text-slate-500
                    ">
                      ▼
                    </span>
                  </div>
                </div>

                <ProductField
                  label="Rack No"
                  name="rack_no"
                  value={form.rack_no}
                  onChange={handleChange}
                  icon={FiMapPin}
                  placeholder="Rack number"
                />
              </div>
            </section>

            {/* STOCK INFORMATION */}



            {/* ADMIN STATUS */}

            {editData && isAdmin && (
              <section className="
                rounded border border-slate-400
                bg-white px-3 py-2.5
              ">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="
                      flex h-7 w-7 items-center justify-center
                      rounded bg-emerald-50 text-emerald-700
                    ">
                      <FiCheckCircle size={15} />
                    </span>

                    <div>
                      <h3 className="text-xs font-bold text-slate-800">
                        Product Status
                      </h3>
                      <p className="text-[10px] text-slate-500">
                        Control product visibility
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <span className={`
                      text-[11px] font-bold
                      ${form.is_active ? "text-emerald-700" : "text-slate-500"}
                    `}>
                      {form.is_active ? "Active" : "Inactive"}
                    </span>

                    <input
                      type="checkbox"
                      checked={Boolean(form.is_active)}
                      onChange={handleActiveChange}
                      disabled={isSaving}
                      className="peer sr-only"
                    />

                    <span className={`
                      relative h-5 w-9 rounded-full transition
                      ${form.is_active ? "bg-emerald-600" : "bg-slate-400"}
                    `}>
                      <span className={`
                        absolute top-0.5 h-4 w-4 rounded-full
                        bg-white shadow-sm transition
                        ${form.is_active ? "left-[18px]" : "left-0.5"}
                      `} />
                    </span>
                  </label>
                </div>
              </section>
            )}

            {editData && isAdmin && (
              <section className="rounded border border-slate-400 bg-white px-3 py-2.5">
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-slate-800">Role-wise Product Visibility</h3>
                  <p className="text-[10px] text-slate-500">Active products can be hidden separately from SS, DS and DLR. CRM continues to see every active product.</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    ["show_to_ss", "Show to SS"],
                    ["show_to_ds", "Show to DS"],
                    ["show_to_dlr", "Show to DLR"],
                  ].map(([field, label]) => (
                    <label key={field} className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 px-2 py-1.5 text-[11px] font-semibold text-slate-700">
                      <input type="checkbox" name={field} checked={Boolean(form[field])} onChange={handleVisibilityChange} disabled={isSaving} className="h-3.5 w-3.5 accent-red-600" />
                      {label}
                      <span className={`ml-auto text-[10px] ${form[field] ? "text-emerald-700" : "text-slate-500"}`}>{form[field] ? "Visible" : "Hidden"}</span>
                    </label>
                  ))}
                </div>
              </section>
            )}

          </div>

          {/* FOOTER */}

          <div className="
            mt-3 flex shrink-0 flex-col-reverse gap-2
            border-t border-slate-300 pt-3
            sm:flex-row sm:justify-end
          ">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="
                inline-flex h-8 items-center justify-center
                rounded border border-slate-400
                bg-white px-4 text-[12px] font-semibold
                text-slate-700 transition
                hover:bg-slate-100
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="
                inline-flex h-8 items-center justify-center gap-2
                rounded border border-red-700
                bg-red-600 px-4 text-[12px] font-bold
                text-white shadow-sm transition
                hover:bg-red-700
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {isSaving ? (
                <>
                  <span className="
                    h-3.5 w-3.5 animate-spin rounded-full
                    border-2 border-white/40 border-t-white
                  " />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave size={13} />
                  {editData ? "Update Product" : "Add Product"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes productModalIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

/* =========================================================
   MAIN PRODUCT PAGE
========================================================= */

export default function ProductPage() {
  const navigate = useNavigate();

  const { data: allProducts = [], isLoading } =
    useAdminAllProducts();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [uploading, setUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [historyProduct, setHistoryProduct] = useState(null);
  const [productHistory, setProductHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  /* MUTATIONS */

  const { mutate: addProduct } = useAddProduct();
  const { mutate: updateProduct } = useUpdateProduct();
  const { mutate: toggleStatus } = useToggleProductStatus();

  /* PRODUCTS */

  const activeProducts = useMemo(
    () =>
      allProducts.filter(
        (product) => product?.is_active === true
      ),
    [allProducts]
  );

  /* SEARCH */

  const filteredProducts = useFuseSearch(
    activeProducts,
    search,
    {
      keys: [
        "product_name",
        "sub_category",
        "product_id",
        "new_launch",
        "top_selling",
      ],
      threshold: 0.3,
    }
  );

  const productsToShow = search
    ? filteredProducts
    : activeProducts;

  /* PAGINATION */

  const totalPages = Math.max(
    1,
    Math.ceil(productsToShow.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const paginatedProducts = productsToShow.slice(
    startIndex,
    endIndex
  );

  const paginationItems = useMemo(() => {
    if (totalPages <= 6) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    if (safePage <= 3) {
      return [1, 2, 3, 4, "...", totalPages];
    }

    if (safePage >= totalPages - 2) {
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      safePage - 1,
      safePage,
      safePage + 1,
      "...",
      totalPages,
    ];
  }, [safePage, totalPages]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  /* PRODUCT AUDIT HISTORY */

  const openProductHistory = async (product) => {
    setHistoryProduct(product);
    setProductHistory([]);
    setHistoryLoading(true);
    try {
      const rows = await fetchProductHistory(product.product_id);
      setProductHistory(Array.isArray(rows) ? rows : []);
    } catch (error) {
      toast.error("Unable to load product history");
      setHistoryProduct(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  /* MODAL */

  const openAddModal = () => {
    setEditData(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditData(product);
    setForm({
      ...EMPTY_FORM,
      ...product,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setShowModal(false);
    setEditData(null);
  };

  /* ADD / UPDATE */

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isSaving) return;

    if (!String(form.product_id ?? "").trim()) {
      toast.error("Product ID is required");
      return;
    }

    if (!String(form.product_name ?? "").trim()) {
      toast.error("Product name is required");
      return;
    }

    // DRF IntegerField accepts null for nullable fields, but not an empty string.
    // Keep optional numeric inputs empty in the UI and send null to the API.
    const toNullableInteger = (value) => {
      if (value === "" || value === null || value === undefined) return null;
      return Number(value);
    };

    const payload = {
      ...form,

      product_id: Number(form.product_id),

      // Nullable integer fields
      moq: toNullableInteger(form.moq),
      live_stock: toNullableInteger(form.live_stock),
      new_launch: toNullableInteger(form.new_launch),
      top_selling: toNullableInteger(form.top_selling),
    };

    if (!Number.isInteger(payload.product_id)) {
      toast.error("Product ID must be a valid whole number");
      return;
    }

    for (const field of [
  "moq",
  "live_stock",
  "new_launch",
  "top_selling",
]) {
      if (payload[field] !== null && !Number.isInteger(payload[field])) {
        toast.error(`${field.replaceAll("_", " ")} must be a whole number`);
        return;
      }
      if (payload[field] !== null && payload[field] < 0) {
        toast.error(`${field.replaceAll("_", " ")} cannot be negative`);
        return;
      }
    }

    setIsSaving(true);

    const callbacks = {
      onSuccess: () => {
        toast.success(
          editData ? "Product updated" : "Product added"
        );

        setIsSaving(false);
        setShowModal(false);
        setEditData(null);
        setForm({ ...EMPTY_FORM });
      },

      onError: (error) => {
        const errorData = error?.response?.data;
        console.error("Product save error:", errorData || error);

        let message = editData ? "Update failed" : "Add failed";
        if (typeof errorData === "string") {
          message = errorData;
        } else if (errorData?.detail) {
          message = errorData.detail;
        } else if (errorData && typeof errorData === "object") {
          const fieldErrors = Object.entries(errorData)
            .map(([field, messages]) => {
              const readable = Array.isArray(messages)
                ? messages.join(", ")
                : String(messages);
              return `${field.replaceAll("_", " ")}: ${readable}`;
            })
            .join(" | ");
          if (fieldErrors) message = fieldErrors;
        }

        toast.error(message, { autoClose: 7000 });
        setIsSaving(false);
      },
    };

    try {
      if (editData) {
        updateProduct(
          {
            productId: editData.product_id,
            updatedData: payload,
          },
          callbacks
        );
      } else {
        addProduct(payload, callbacks);
      }
    } catch (error) {
      console.error("Product submit error:", error);
      toast.error("Something went wrong while saving the product");
      setIsSaving(false);
    }
  };

  /* IMAGE UPLOAD */

  const handleImageUpload = async (
    productId,
    file,
    type = "image"
  ) => {
    try {
      let response;

      if (type === "image") {
        response = await uploadProductImage({
          productId,
          imageFile: file,
        });
      } else {
        response = await uploadProductImage2({
          productId,
          imageFile: file,
        });
      }

      toast.success(`${type} uploaded successfully`);

      console.log(`Uploaded ${type} URL:`, response.url);
    } catch (error) {
      console.error("Image upload error:", error);
      toast.error(`${type} upload failed`);
    }
  };

  const handleFileChange = (event, productId, type) => {
    const file = event.target.files?.[0];

    if (file) {
      handleImageUpload(productId, file, type);
    }

    event.target.value = "";
  };

  /* DOWNLOAD TEMPLATE */

  const handleDownloadTemplate = async () => {
    try {
      const res = await downloadProductTemplate();

      const url = window.URL.createObjectURL(
        new Blob([res.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", "product_template.xlsx");

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success("Template downloaded");
    } catch (error) {
      console.error("Template download error:", error);
      toast.error("Failed to download template");
    }
  };

  /* BULK UPLOAD */

  const handleBulkUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await bulkUploadProducts(formData);

      toast.success(
        `Upload Completed: ${res.data.created} Created, ${res.data.updated} Updated`
      );
    } catch (error) {
      console.error("Bulk upload error:", error);
      toast.error("Bulk upload failed");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  /* LOADING */

  if (isLoading) {
    return (
      <div className="
        flex h-full min-h-40 items-center justify-center
        text-xs font-medium text-slate-600
      ">
        <span className="
          mr-2 h-4 w-4 animate-spin rounded-full
          border-2 border-slate-300 border-t-red-600
        " />
        Loading products...
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">

      {/* HEADER */}

      <div className="
        mb-2 flex shrink-0 items-center justify-between gap-2
      ">
        <div className="flex min-w-0 items-center gap-2">
          <div className="
            flex h-8 w-8 shrink-0 items-center justify-center
            rounded bg-red-600 text-white
          ">
            <FiPackage size={16} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[15px] font-bold text-slate-900">
                Products
              </h1>

              <span className="
                rounded border border-emerald-300
                bg-emerald-50 px-1.5 py-0.5
                text-[10px] font-bold text-emerald-700
              ">
                {activeProducts.length.toLocaleString()} Active
              </span>
            </div>

            <p className="text-[10px] text-slate-500">
              Product catalogue & inventory
            </p>
          </div>
        </div>

        <span className="
          shrink-0 text-[10px] font-semibold text-slate-600
        ">
          {productsToShow.length.toLocaleString()} records
        </span>
      </div>

      {/* TOOLBAR */}

      <div className="
        mb-2 flex shrink-0 flex-col gap-2
        rounded border border-slate-300
        bg-white p-2 
        lg:flex-row lg:items-center lg:justify-between
      ">
        {/* SEARCH */}

        <div className="relative min-w-0 lg:w-[330px]">
          <FiSearch
            size={14}
            className="
              pointer-events-none absolute left-2.5 top-1/2
              -translate-y-1/2 text-slate-500
            "
          />

          <input
            type="text"
            value={search}
            placeholder="Search product, category or ID..."
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            className="
              h-8 w-full rounded
              border border-slate-400 bg-white
              pl-8 pr-2 text-[12px] font-medium
              text-slate-800 outline-none
              placeholder:text-slate-400
              focus:border-red-500 focus:ring-2 focus:ring-red-100
            "
          />
        </div>

        {/* ACTIONS */}

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={openAddModal}
            className="
              inline-flex h-8 items-center gap-1.5
              rounded border border-red-700
              bg-red-600 px-2.5 text-[11px]
              font-bold text-white transition
              hover:bg-red-700
            "
          >
            <FiPackage size={13} />
            Add Product
          </button>

          <button
            type="button"
            onClick={() => navigate("/inactive")}
            title="View inactive products"
            className="
              inline-flex h-8 items-center gap-1.5
              rounded border border-red-300
              bg-red-50 px-2.5 text-[11px]
              font-bold text-red-700 transition
              hover:bg-red-100
            "
          >
            <FiPower size={13} />
            Inactive
          </button>

          <button
            type="button"
            onClick={exportProductsExcel}
            className="
              inline-flex h-8 items-center gap-1.5
              rounded border border-slate-400
              bg-white px-2.5 text-[11px]
              font-semibold text-slate-700 transition
              hover:bg-slate-100
            "
          >
            <FiDownload size={13} />
            Export
          </button>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="
              inline-flex h-8 items-center gap-1.5
              rounded border border-slate-400
              bg-white px-2.5 text-[11px]
              font-semibold text-slate-700 transition
              hover:bg-slate-100
            "
          >
            <FiFileText size={13} />
            Template
          </button>

          <label className={`
            inline-flex h-8 items-center gap-1.5
            rounded border border-slate-400
            bg-white px-2.5 text-[11px]
            font-semibold text-slate-700 transition
            ${uploading
              ? "pointer-events-none opacity-50"
              : "cursor-pointer hover:bg-slate-100"}
          `}>
            {uploading ? (
              <span className="
                h-3 w-3 animate-spin rounded-full
                border-2 border-slate-300 border-t-red-600
              " />
            ) : (
              <FiUpload size={13} />
            )}

            {uploading ? "Uploading..." : "Upload"}

            <input
              type="file"
              accept=".xlsx"
              onChange={handleBulkUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* TABLE CARD */}

      <div className="
        flex min-h-0 flex-1 flex-col
        overflow-hidden rounded
        border border-slate-400 bg-white shadow-sm
      ">
        {/* TABLE HEADER */}

        <div className="
          flex h-8 shrink-0 items-center justify-between
          border-b border-slate-400
          bg-slate-100 px-2
        ">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />

            <span className="text-[11px] font-bold text-slate-800">
              Product List
            </span>
          </div>

          <span className="text-[10px] font-semibold text-slate-600">
            Page {safePage} / {totalPages}
          </span>
        </div>

        {/* TABLE */}

        <div className="
          min-h-0 flex-1 overflow-auto
          [scrollbar-width:thin]
        ">
          <table className="
            w-full min-w-[1650px]
            border-collapse text-[11px] text-slate-800
          ">
            <thead className="sticky top-0 z-30">

              {/* GROUP HEADER */}

              <tr className="h-7">
                <th
                  colSpan={7}
                  className="
                    border border-slate-400 bg-slate-200
                    px-1 text-center text-[11px]
                    font-extrabold uppercase tracking-wide
                    text-slate-700
                  "
                >
                  Product
                </th>

                <th
                  colSpan={3}
                  className="
                    border border-red-300 bg-red-50
                    px-1 text-center text-[11px]
                    font-extrabold uppercase tracking-wide
                    text-red-700
                  "
                >
                  Stock
                </th>

                <th
                  colSpan={3}
                  className="
                    border border-blue-300 bg-blue-50
                    px-1 text-center text-[11px]
                    font-extrabold uppercase tracking-wide
                    text-blue-700
                  "
                >
                  Price
                </th>

                <th
                  colSpan={11}
                  className="
                    border border-slate-400 bg-slate-200
                    px-1 text-center text-[11px]
                    font-extrabold uppercase tracking-wide
                    text-slate-700
                  "
                >
                  Details / Actions
                </th>
              </tr>

              {/* COLUMN HEADER */}

              <tr className="h-7 bg-white">


                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  ID
                </th>

                <th className="w-15 min-w-15 border border-slate-300 px-1 text-center font-bold">
                  Category
                </th>

                <th className="w-20 min-w-20 border border-slate-300 px-1 text-center font-bold">
                  Name
                </th>

                <th className="w-9 min-w-9 border border-slate-300 bg-amber-50 px-1 text-center font-bold text-amber-800">
                  CTN
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  Guarantee
                </th>

                <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
                  Type
                </th>

                <th className="w-9 min-w-9 border border-slate-400 px-1 text-center font-bold">
                  Mah
                </th>

                <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
                  Mum
                </th>

                <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
                  Delhi
                </th>

                <th className="w-9 min-w-9 border border-red-300 bg-red-50 px-1 text-center font-bold text-red-700">
                  V
                </th>

                <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
                  SS
                </th>

                <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
                  DS
                </th>

                <th className="w-9 min-w-9 border border-blue-300 bg-blue-50 px-1 text-center font-bold text-blue-700">
                  DLR
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  MOQ
                </th>

                <th className="w-12 min-w-12 border border-violet-300 bg-violet-50 px-1 text-center font-bold text-violet-700">
                  New Launch
                </th>

                <th className="w-12 min-w-12 border border-fuchsia-300 bg-fuchsia-50 px-1 text-center font-bold text-fuchsia-700">
                  Top Selling
                </th>

                <th className="w-9 min-w-9 border border-slate-300 bg-emerald-50 px-1 text-center font-bold text-emerald-700">
                  Rack
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  Qty
                </th>

                <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
                  Up
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  Img
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  On
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  Edit
                </th>

                <th className="w-5 min-w-5 border border-slate-300 px-1 text-center font-bold">
                  Up2
                </th>

                <th className="w-9 min-w-9 border border-slate-300 px-1 text-center font-bold">
                  Img
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={24}
                    className="
                      h-32 border border-slate-300
                      text-center text-[12px]
                      font-medium text-slate-500
                    "
                  >
                    No products found
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((prod, index) => {
                  const rowNumber = startIndex + index + 1;

                  return (
                    <tr
                      key={prod.product_id}
                      className="group h-7 transition-colors hover:bg-slate-50"
                    >


                      <td
                        title={prod.product_id}
                        className="
                          truncate border border-slate-300
                          px-1 text-center font-bold
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.product_id}
                      </td>

                      {/* CATEGORY */}

                      <td
                        title={prod.sub_category}
                        className="
                          max-w-15 truncate border border-slate-300
                          px-1 text-center font-medium
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.sub_category || "—"}
                      </td>

                      {/* NAME */}

                      <td
                        title={prod.product_name}
                        className="
                          max-w-20 truncate border border-slate-300
                          px-1 text-center font-semibold
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.product_name || "—"}
                      </td>

                      {/* CARTON */}

                      <td className="
                        border border-amber-300 bg-amber-50
                        px-1 text-center font-bold
                        text-amber-800 group-hover:bg-amber-100
                      ">
                        {prod.cartoon_size || "—"}
                      </td>

                      {/* GUARANTEE */}

                      <td
                        title={prod.guarantee}
                        className="
                          max-w-9 truncate border border-slate-300
                          px-1 text-center font-medium
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.guarantee || "—"}
                      </td>

                      {/* TYPE */}

                      <td
                        title={prod.product_type}
                        className="
                          max-w-9 truncate border border-slate-300
                          px-1 text-center font-medium
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.product_type || "—"}
                      </td>

                      {/* MAH */}

                      <td className="
                        border border border-slate-300
                        px-1 text-center font-bold
                        text-slate-700 
                      ">
                        {prod.mah || "—"}
                      </td>

                      {/* MUMBAI */}

                      <td className="
                        border border-red-300 bg-red-50
                        px-1 text-center font-bold
                        text-red-700 group-hover:bg-red-100
                      ">
                        {prod.mumbai_stock || 0}
                      </td>

                      {/* DELHI */}

                      <td className="
                        border border-red-300 bg-red-50
                        px-1 text-center font-bold
                        text-red-700 group-hover:bg-red-100
                      ">
                        {prod.live_stock || 0}
                      </td>

                      {/* VIRTUAL STOCK */}

                      <td className="
                        border border-red-300 bg-red-50
                        px-1 text-center font-extrabold
                        text-red-700 group-hover:bg-red-100
                      ">
                        {prod.virtual_stock || 0}
                      </td>

                      {/* SS PRICE */}

                      <td className="
                        border border-blue-300 bg-blue-50
                        px-1 text-center font-bold
                        text-blue-700 group-hover:bg-blue-100
                      ">
                        {prod.price ?? "—"}
                      </td>

                      {/* DS PRICE */}

                      <td className="
                        border border-blue-300 bg-blue-50
                        px-1 text-center font-bold
                        text-blue-700 group-hover:bg-blue-100
                      ">
                        {prod.ds_price ?? "—"}
                      </td>

                      {/* DLR PRICE */}

                      <td className="
                        border border-blue-300 bg-blue-50
                        px-1 text-center font-bold
                        text-blue-700 group-hover:bg-blue-100
                      ">
                        {prod.dlr_price ?? "—"}
                      </td>

                      {/* MOQ */}

                      <td className="
                        border border-slate-300 bg-slate-50
                        px-1 text-center font-semibold
                        text-slate-800 
                      ">
                        {prod.moq || "—"}
                      </td>

                      {/* NEW LAUNCH */}

                      <td className="border border-violet-300 bg-violet-50 px-1 text-center font-bold text-violet-700">
                        {prod.new_launch ?? "—"}
                      </td>

                      {/* TOP SELLING */}

                      <td className="border border-fuchsia-300 bg-fuchsia-50 px-1 text-center font-bold text-fuchsia-700">
                        {prod.top_selling ?? "—"}
                      </td>

                      {/* RACK */}

                      <td className="
                        border border-slate-300 px-1
                        text-center group-hover:bg-slate-100
                      ">
                        {prod.rack_no ? (
                          <span className="
                            rounded bg-emerald-50 px-1 py-0.5
                            text-[10px] font-bold text-emerald-700
                          ">
                            {prod.rack_no}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      {/* QUANTITY TYPE */}

                      <td
                        title={prod.quantity_type}
                        className="
                          max-w-9 truncate border border-slate-300
                          px-1 text-center font-medium
                          group-hover:bg-slate-100
                        "
                      >
                        {prod.quantity_type || "—"}
                      </td>

                      {/* UPLOAD IMAGE */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <label
                          title="Upload image"
                          className="
                            inline-flex h-6 w-6 cursor-pointer
                            items-center justify-center rounded
                            text-red-600 hover:bg-red-50
                          "
                        >
                          <FiUpload size={12} />

                          <input
                            type="file"
                            accept="image/*"
                            onChange={(event) =>
                              handleFileChange(
                                event,
                                prod.product_id,
                                "image"
                              )
                            }
                            className="hidden"
                          />
                        </label>
                      </td>

                      {/* IMAGE */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <div className="
                          mx-auto flex h-5 w-8 items-center
                          justify-center overflow-hidden
                          rounded border border-slate-300
                          bg-slate-50
                        ">
                          <img
                            src={
                              prod?.image
                                ? `https://res.cloudinary.com/djyr368zj/${prod.image}`
                                : makpower_image
                            }
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </td>

                      {/* ACTIVE STATUS */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <label className="
                          relative inline-flex cursor-pointer items-center
                        ">
                          <input
                            type="checkbox"
                            checked={Boolean(prod.is_active)}
                            onChange={() =>
                              toggleStatus(
                                {
                                  productId: prod.product_id,
                                  isActive: !prod.is_active,
                                },
                                {
                                  onSuccess: () =>
                                    toast.success(
                                      `Product ${!prod.is_active
                                        ? "Activated"
                                        : "Deactivated"
                                      }`
                                    ),
                                  onError: () =>
                                    toast.error(
                                      "Failed to update status"
                                    ),
                                }
                              )
                            }
                            className="peer sr-only"
                          />

                          <span className="
                            h-3 w-5.5 rounded-full
                            bg-slate-300 transition
                            peer-checked:bg-emerald-600
                          " />

                          <span className="
                            absolute left-0.5 h-2 w-2
                            rounded-full bg-white shadow
                            transition peer-checked:translate-x-2.5
                          " />
                        </label>
                      </td>

                      {/* EDIT */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <div className="inline-flex items-center justify-center gap-0.5">
                          <button type="button" title="Product change history" onClick={() => openProductHistory(prod)} className="inline-flex h-6 w-6 items-center justify-center rounded text-blue-600 hover:bg-blue-50">
                            <FiClock size={12} />
                          </button>
                          <button type="button" title="Edit product" onClick={() => openEditModal(prod)} className="inline-flex h-6 w-6 items-center justify-center rounded text-orange-600 hover:bg-orange-50">
                            <FiEdit size={12} />
                          </button>
                        </div>
                      </td>

                      {/* UPLOAD IMAGE 2 */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <label
                          title="Upload second image"
                          className="
                            inline-flex h-6 w-6 cursor-pointer
                            items-center justify-center rounded
                            text-orange-600 hover:bg-orange-50
                          "
                        >
                          <FiUpload size={12} />

                          <input
                            type="file"
                            accept="image/*"
                            onChange={(event) =>
                              handleFileChange(
                                event,
                                prod.product_id,
                                "image2"
                              )
                            }
                            className="hidden"
                          />
                        </label>
                      </td>

                      {/* IMAGE 2 */}

                      <td className="
                        border border-slate-300 px-0.5
                        text-center group-hover:bg-slate-100
                      ">
                        <div className="
                          mx-auto flex h-5 w-8 items-center
                          justify-center overflow-hidden
                          rounded border border-slate-300
                          bg-slate-50
                        ">
                          <img
                            src={
                              prod?.image2
                                ? `https://res.cloudinary.com/djyr368zj/${prod.image2}`
                                : makpower_image
                            }
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="
          flex min-h-9 shrink-0 items-center
          justify-between gap-2
          border-t border-slate-400
          bg-slate-100 px-2
        ">
          <div className="
            text-[10px] font-medium text-slate-600
          ">
            {productsToShow.length > 0
              ? `Showing ${startIndex + 1}–${Math.min(
                endIndex,
                productsToShow.length
              )} of ${productsToShow.length}`
              : "No products"}
          </div>

          <div className="flex items-center gap-0.5">
            {/* PREVIOUS */}

            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => goToPage(safePage - 1)}
              className="
                flex h-6 w-6 items-center justify-center
                rounded border border-slate-400
                bg-white text-slate-700 transition
                hover:border-red-400 hover:text-red-600
                disabled:pointer-events-none disabled:opacity-30
              "
            >
              <FiChevronLeft size={13} />
            </button>

            {/* PAGE NUMBERS */}

            {paginationItems.map((item, index) =>
              item === "..." ? (
                <span
                  key={`dots-${index}`}
                  className="
                    flex h-6 w-4 items-center justify-center
                    text-[11px] font-semibold text-slate-500
                  "
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToPage(item)}
                  className={`
                    flex h-6 min-w-6 items-center
                    justify-center rounded px-1
                    text-[10px] font-bold transition
                    ${safePage === item
                      ? "border border-red-700 bg-red-600 text-white"
                      : "border border-transparent text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    }
                  `}
                >
                  {item}
                </button>
              )
            )}

            {/* NEXT */}

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="
                flex h-6 w-6 items-center justify-center
                rounded border border-slate-400
                bg-white text-slate-700 transition
                hover:border-red-400 hover:text-red-600
                disabled:pointer-events-none disabled:opacity-30
              "
            >
              <FiChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}

      {historyProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-2 sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setHistoryProduct(null); }}>
          <section role="dialog" aria-modal="true" className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-md border border-slate-400 bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-300 px-3 py-2">
              <div><h2 className="text-sm font-bold text-slate-900">Product History</h2><p className="text-[10px] text-slate-500">{historyProduct.product_id} · {historyProduct.product_name}</p></div>
              <button type="button" onClick={() => setHistoryProduct(null)} className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-slate-600 hover:bg-slate-100"><FiX size={14} /></button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {historyLoading ? <p className="py-8 text-center text-xs text-slate-500">Loading history…</p> : productHistory.length === 0 ? <p className="py-8 text-center text-xs text-slate-500">No audit history recorded yet. New changes will appear here.</p> : (
                <div className="space-y-2">
                  {productHistory.map((entry) => (
                    <article key={entry.id} className="rounded border border-slate-200 p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] font-bold text-slate-800">{entry.action}</span><span className="text-[10px] text-slate-500">{entry.changed_at ? new Date(entry.changed_at).toLocaleString() : ""}</span></div>
                      <p className="mt-0.5 text-[10px] text-slate-500">{entry.changed_by_name || entry.changed_by_user_id || "System"}{entry.changed_by_role ? ` · ${entry.changed_by_role}` : ""}</p>
                      <div className="mt-2 space-y-1">
                        {(entry.changed_fields || []).map((field) => (
                          <div key={field} className="grid grid-cols-[minmax(90px,0.8fr)_1fr_1fr] gap-2 border-t border-slate-100 pt-1 text-[10px]">
                            <span className="font-semibold text-slate-600">{field.replaceAll("_", " ")}</span>
                            <span className="break-all text-slate-500">{String(entry.before_data?.[field] ?? "—")}</span>
                            <span className="break-all font-semibold text-slate-800">{String(entry.after_data?.[field] ?? "—")}</span>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      <ProductEditModel
        show={showModal}
        onClose={closeModal}
        onSubmit={handleSubmit}
        form={form}
        setForm={setForm}
        editData={editData}
        isSaving={isSaving}
      />
    </div>
  );
}
