
// // import {
// //   NavLink,
// //   useNavigate,
// //   useLocation,
// // } from "react-router-dom";

// // import { useAuth } from "../context/AuthContext";

// // import {
// //   FaUserCircle,
// //   FaSearch,
// //   FaHome,
// //   FaGift,
// //   FaUsers,
// //   FaBoxOpen,
// //   FaHistory,
// //   FaShoppingCart,
// //   FaList,
// //   FaPlus,
// //   FaSignOutAlt,
// //   FaChartLine,
// //   FaRoute,
// //   FaCog,
// //   FaCommentDots,
// //   FaUserTie,
// //   FaTag,
// //   FaClipboardList,
// //   FaTruck,
// //   FaTools,
// //   FaBookOpen,
// //   FaImage,
// //   FaBox,
// // } from "react-icons/fa";

// // import {

// //   MoreVertical,
// //   Tags,
// //   PanelLeftClose,
// //   PanelLeftOpen,
// //   ActivityIcon,
// //   RefreshCw,
// //   Boxes,
// //   History,
// // } from "lucide-react";

// // import {
// //   useState,
// //   useRef,
// //   useEffect,
// //   useLayoutEffect,
// //   useMemo,
// // } from "react";

// // import { useCachedProducts } from "../hooks/useCachedProducts";
// // import { useSchemes } from "../hooks/useSchemes";
// // import useFuseSearch from "../hooks/useFuseSearch";

// // import collapsedLogo from "../assets/images/makpower_image.webp";
// // import expandedLogo from "../assets/images/sidebar_logo.webp";

// // import { useSelectedProducts } from "../hooks/useSelectedProducts";
// // import { useStock } from "../context/StockContext";
// // import InactiveStockNotification from "./InactiveStockNotification";

// // /* =========================================================
// //    CONSTANTS
// // ========================================================= */

// // const EXCLUDED_CATEGORIES = new Set([
// //   "SPEAKER PCB",
// //   "SPEAKER PACKING",
// //   "SPEAKER HOUSING",
// // ]);

// // const PRICE_MANAGEMENT_ALLOWED_USER_IDS = new Set([
// //   "CRM0002",
// //   "AD0001",
// //   "CRM0004",
// // ]);

// // const SIDEBAR_COLLAPSED_WIDTH = 72;
// // const SIDEBAR_EXPANDED_WIDTH = 220;

// // /* =========================================================
// //    COMPONENT
// // ========================================================= */

// // export default function Navbar({
// //   sidebarCollapsed,
// //   setSidebarCollapsed,
// // }) {
// //   const { user, logout } = useAuth();
// //   const canViewActualStock =
// //   String(user?.user_id || "").trim().toUpperCase() === "RW0001";

// //   const navigate = useNavigate();
// //   const location = useLocation();

// //   const { getStockValue } = useStock();

// //   /* =========================================================
// //      UI STATE
// //   ========================================================= */

// //   const [profileDropdownOpen, setProfileDropdownOpen] =
// //     useState(false);

// //   const [searchTerm, setSearchTerm] = useState("");

// //   const [searchDropdownOpen, setSearchDropdownOpen] =
// //     useState(false);

// //   const [cartCount, setCartCount] = useState(0);

// //   const [sidebarReady, setSidebarReady] = useState(false);

// //   /* =========================================================
// //      REFS
// //   ========================================================= */

// //   const profileRef = useRef(null);
// //   const searchRef = useRef(null);


// //   /* =========================================================
// //      SELECTED PRODUCTS
// //   ========================================================= */

// //   const {
// //     selectedProducts,
// //     addProduct,
// //     updateQuantity,
// //     updateCartoon,
// //     cartoonSelection,
// //   } = useSelectedProducts();

// //   /* =========================================================
// //      PRODUCTS
// //   ========================================================= */

// //   const {
// //   data: allProductsRaw = [],
// //   isLoading,
// //   refetch: refetchProducts,
// //   isFetching: isProductsFetching,
// // } = useCachedProducts();

// //   const { data: schemes = [] } = useSchemes();

// //   /* =========================================================
// //      SPECIAL EXPANDED PAGES
// //   ========================================================= */

// //   const isAlwaysExpandedPage = useMemo(
// //     () =>
// //       location.pathname === "/dashboard" ||
// //       location.pathname === "/documents" ||
// //       location.pathname === "/documents/list" ||
// //       location.pathname === "/crm/orders" ||
// //       location.pathname === "/fg-ims" ||
// //       location.pathname === "/all-categories" ||
// //       location.pathname === "/fg-ims/dispatch" ||
// //       location.pathname === "/fg-ims/ledger" ||
// //       location.pathname === "/fg-ims/dispatch-history" ||
// //       location.pathname === "/user-schemes",
// //     [location.pathname]
// //   );

// //   /* =========================================================
// //      PRICE MANAGEMENT ACCESS
// //   ========================================================= */

// //   const canAccessPriceManagement = useMemo(() => {
// //     if (user?.role !== "CRM") {
// //       return true;
// //     }

// //     return PRICE_MANAGEMENT_ALLOWED_USER_IDS.has(
// //       String(user?.user_id || "").trim().toUpperCase()
// //     );
// //   }, [user?.role, user?.user_id]);

// //   /* =========================================================
// //      PRODUCTS
// //   ========================================================= */

// //   const allProducts = useMemo(() => {
// //     if (!Array.isArray(allProductsRaw)) {
// //       return [];
// //     }

// //     return allProductsRaw
// //       .map((product) => ({
// //         ...product,
// //         id: product.id ?? product.product_id,
// //       }))
// //       .filter((product) => product.is_active === true)
// //       .filter((product) => {
// //         const category = String(
// //           product.sub_category || ""
// //         )
// //           .trim()
// //           .toUpperCase();

// //         return !EXCLUDED_CATEGORIES.has(category);
// //       });
// //   }, [allProductsRaw]);

// //   /* =========================================================
// //      SEARCH
// //   ========================================================= */

// //   const fuseResults = useFuseSearch(
// //     allProducts,
// //     searchTerm,
// //     {
// //       keys: [
// //         "sub_category",
// //         "sale_names",
// //         "product_name",
// //       ],
// //       threshold: 0.3,
// //     }
// //   );

// //   const searchResults = useMemo(() => {
// //     const query = searchTerm.trim();

// //     if (!query) {
// //       return [];
// //     }

// //     const uniqueResults = new Map();
// //     const lowerSearch = query.toLowerCase();

// //     (fuseResults || []).forEach((product) => {
// //       const category = String(
// //         product.sub_category || ""
// //       )
// //         .trim()
// //         .toUpperCase();

// //       if (EXCLUDED_CATEGORIES.has(category)) {
// //         return;
// //       }

// //       const matchedSaleName = Array.isArray(
// //         product.sale_names
// //       )
// //         ? product.sale_names.find((name) =>
// //           String(name)
// //             .toLowerCase()
// //             .includes(lowerSearch)
// //         )
// //         : null;

// //       const productNameMatch =
// //         product.product_name
// //           ?.toLowerCase()
// //           .includes(lowerSearch);

// //       const categoryMatch =
// //         product.sub_category
// //           ?.toLowerCase()
// //           .includes(lowerSearch);

// //       const matchFound =
// //         productNameMatch ||
// //         categoryMatch ||
// //         !!matchedSaleName;

// //       if (matchFound) {
// //         uniqueResults.set(product.id, {
// //           ...product,
// //           _displayName:
// //             matchedSaleName ||
// //             product.product_name,
// //         });
// //       }
// //     });

// //     return Array.from(uniqueResults.values());
// //   }, [fuseResults, searchTerm]);

// //   const searchResultsLimited = useMemo(
// //     () => searchResults.slice(0, 6),
// //     [searchResults]
// //   );

// //   /* =========================================================
// //      HELPERS
// //   ========================================================= */

// //   const hasScheme = (productId) =>
// //     schemes.some(
// //       (scheme) =>
// //         Array.isArray(scheme.conditions) &&
// //         scheme.conditions.some(
// //           (condition) =>
// //             condition.product === productId
// //         )
// //     );

// //   const isAdded = (id) =>
// //     selectedProducts.some(
// //       (product) => product.id === id
// //     );

// //   /* =========================================================
// //      LOGOUT
// //   ========================================================= */

// //   const handleLogout = () => {
// //     logout(() => {
// //       navigate("/login");
// //     });
// //   };

// //   /* =========================================================
// //      ADD PRODUCT
// //   ========================================================= */

// //   const handleAddProduct = (product) => {
// //     if (isAdded(product.id)) {
// //       return;
// //     }

// //     const isDS = user?.role === "DS";
// //     const moq = product.moq || 1;

// //     const initialQty = isDS
// //       ? 1
// //       : product.cartoon_size &&
// //         product.cartoon_size > 1
// //         ? product.cartoon_size
// //         : moq;

// //     addProduct({
// //       ...product,
// //       quantity: initialQty,
// //     });
// //   };

// //   /* =========================================================
// //      SIDEBAR ROUTE BEHAVIOR
// //   ========================================================= */

// //   useLayoutEffect(() => {
// //     if (isAlwaysExpandedPage) {
// //       if (sidebarCollapsed !== false) {
// //         setSidebarCollapsed(false);
// //       }
// //     } else {
// //       if (sidebarCollapsed !== true) {
// //         setSidebarCollapsed(true);
// //       }
// //     }

// //     setSidebarReady(true);

// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [
// //     location.pathname,
// //     isAlwaysExpandedPage,
// //     setSidebarCollapsed,
// //   ]);

// //   /* =========================================================
// //      MANUAL SIDEBAR TOGGLE
// //   ========================================================= */

// //   const handleSidebarToggle = () => {
// //     if (isAlwaysExpandedPage) {
// //       return;
// //     }

// //     setSidebarCollapsed(
// //       (current) => !current
// //     );
// //   };

// //   /* =========================================================
// //      CART COUNT
// //   ========================================================= */

// //   useEffect(() => {
// //     if (
// //       user?.role !== "SS" &&
// //       user?.role !== "DS"
// //     ) {
// //       return;
// //     }

// //     const updateCart = () => {
// //       try {
// //         const saved = localStorage.getItem(
// //           "selectedProducts"
// //         );

// //         const parsed = saved
// //           ? JSON.parse(saved)
// //           : [];

// //         setCartCount(
// //           Array.isArray(parsed)
// //             ? parsed.length
// //             : 0
// //         );
// //       } catch {
// //         setCartCount(0);
// //       }
// //     };

// //     updateCart();

// //     const interval = setInterval(
// //       updateCart,
// //       500
// //     );

// //     return () => {
// //       clearInterval(interval);
// //     };
// //   }, [user?.role]);

// //   /* =========================================================
// //      CLOSE DROPDOWNS
// //   ========================================================= */

// //   useEffect(() => {
// //     const handler = (event) => {
// //       if (
// //         profileRef.current &&
// //         !profileRef.current.contains(
// //           event.target
// //         )
// //       ) {
// //         setProfileDropdownOpen(false);
// //       }

// //       if (
// //         searchRef.current &&
// //         !searchRef.current.contains(
// //           event.target
// //         )
// //       ) {
// //         setSearchDropdownOpen(false);
// //       }
// //     };

// //     document.addEventListener(
// //       "mousedown",
// //       handler
// //     );

// //     return () => {
// //       document.removeEventListener(
// //         "mousedown",
// //         handler
// //       );
// //     };
// //   }, []);

// //   /* =========================================================
// //      ROLE NAVIGATION
// //   ========================================================= */

// //   const navItems = useMemo(() => {
// //     const items = [];

// //     /* =======================================================
// //        ADMIN
// //     ======================================================= */

// //     if (user?.role === "ADMIN") {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Products",
// //           path: "/products",
// //           icon: <FaBoxOpen />,
// //         },
// //         {
// //           label: "Price Management",
// //           path: "/price-management",
// //           icon: <Tags />,
// //         },

// //         {
// //           label: "Sale Name",
// //           path: "/sale-name",
// //           icon: <FaTag />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Users",
// //           path: "/all-users/list",
// //           icon: <FaUsers />,
// //         },
// //         {
// //           label: "All Orders",
// //           path: "/all/orders-history",
// //           icon: <FaClipboardList />,
// //         },
// //         {
// //           label: "Dispatch",
// //           path: "/dispatch-entries",
// //           icon: <FaTruck />,
// //         },
// //         {
// //           label: "Not In Stock",
// //           path: "/not-in-stock-reports",
// //           icon: <FaChartLine />,
// //         },
// //         {
// //           label: "Track Orders",
// //           path: "/orders-tracking",
// //           icon: <FaRoute />,
// //         },
// //         // {
// //         //   label: "Goa Trip",
// //         //   path: "/goa-couple-trip-schemes",
// //         //   icon: <FaUmbrellaBeach />,
// //         // },
// //         {
// //           label: "Catalogue",
// //           path: "/product-images-pdf",
// //           icon: <FaBookOpen />,
// //         }
// //       );
// //     }

// //     /* =======================================================
// //        CRM
// //     ======================================================= */

// //     if (user?.role === "CRM") {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Users",
// //           path: "/all-users/list",
// //           icon: <FaUsers />,
// //         },
// //         {
// //           label: "ASM Management",
// //           path: "/asm-assignment",
// //           icon: <FaUserTie />,
// //         },
// //         {
// //           label: "New Orders",
// //           path: "/crm/orders",
// //           icon: <FaShoppingCart />,
// //         },
// //         {
// //           label: "Remarks",
// //           path: "/remarks",
// //           icon: <FaCommentDots />,
// //         },
// //         {
// //           label: "History",
// //           path: "/all/orders-history",
// //           icon: <FaHistory />,
// //         },
// //         {
// //           label: "Track Orders",
// //           path: "/order-records",
// //           icon: <FaRoute />,
// //         },
// //         {
// //           label: "Not In Stock",
// //           path: "/not-in-stock-reports",
// //           icon: <FaChartLine />,
// //         },
// //         // {
// //         //   label: "Goa Trip",
// //         //   path: "/goa-couple-trip-schemes",
// //         //   icon: <FaUmbrellaBeach />,
// //         // },
// //         {
// //           label: "Catalogue",
// //           path: "/product-images-pdf",
// //           icon: <FaBookOpen />,
// //         },
// //         {
// //           label: "Spare Parts",
// //           path: "/category/Spare%20parts/subcategories",
// //           icon: <FaTools />,
// //         }
// //       );

// //       /*
// //         Price Management:
// //         Only selected CRM user IDs can see it.
// //       */

// //       if (
// //         PRICE_MANAGEMENT_ALLOWED_USER_IDS.has(
// //           String(user?.user_id || "")
// //             .trim()
// //             .toUpperCase()
// //         )
// //       ) {
// //         items.push({
// //           label: "Price Management",
// //           path: "/price-management",
// //           icon: <Tags />,
// //         });
// //       }
// //     }

// //     /* =======================================================
// //        ASM
// //     ======================================================= */

// //     if (user?.role === "ASM") {
// //       items.push(
// //         {
// //           label: "ASM Dashboard",
// //           path: "/asm",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         }
// //       );
// //     }

// //     /* =======================================================
// //        DS
// //     ======================================================= */

// //     if (user?.role === "DS") {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         },
// //         {
// //           label: "Orders",
// //           path: "/ds/my-orders",
// //           icon: <FaClipboardList />,
// //         }
// //       );
// //     }



// //     /* =======================================================
// //        SS
// //     ======================================================= */

// //     if (user?.role === "SS") {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Orders",
// //           path: "/ss/history",
// //           icon: <FaClipboardList />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         }
// //       );
// //     }

// //     /* =======================================================
// //        HR
// //     ======================================================= */

// //     if (user?.role === "HR") {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/home",
// //           icon: <FaHome />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         },
// //         {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Orders",
// //           path: "/remarks",
// //           icon: <FaClipboardList />,
// //         },
// //       );
// //     }


// //     if (["AC", "PUR", "REJ"].includes(user?.role)) {
// //       items.push(
// //         {
// //           label: "Dashboard",
// //           path: "/documents",
// //           icon: <FaHome />,
// //           end: true,
// //         },
// //         {
// //           label: "Galary",
// //           path: "/documents/list",
// //           icon: <FaImage />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         },
// //       );
// //     }

// //       if (user?.role === "RW") {
// //       items.push(
// //          {
// //           label: "Dashboard",
// //           path: "/home",
// //           icon: <FaHome />,
// //           end: true,
// //         },
// //          {
// //           label: "Schemes",
// //           path: "/user-schemes",
// //           icon: <FaGift />,
// //         },
// //         {
// //           label: "Galary",
// //           path: "/documents/list",
// //           icon: <FaImage />,
// //         },
// //         {
// //           label: "Galary",
// //           path: "/product-usage",
// //           icon: <FaBox />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         },

// //       )}

// //      if (user?.role === "DIS") {
// //       items.push(
// //          {
// //           label: "Dashboard",
// //           path: "/fg-ims",
// //           icon: <FaHome />,
// //           end: true,
// //         },
// //         {
// //           label: "Galary",
// //           path: "/documents/list",
// //           icon: <FaImage />,
// //         },
// //         {
// //           label: "Categories",
// //           path: "/all-categories",
// //           icon: <FaList />,
// //         },
// //         {
// //           label: "Dispatch",
// //           path: "/fg-ims/dispatch",
// //           icon: <FaTruck />,
// //         },

// //         {
// //           label: "In & Out",
// //           path: "/fg-ims/ledger",
// //           icon: <Boxes />,
// //         },
// //         {
// //           label: "History",
// //           path: "/fg-ims/dispatch-history",
// //           icon: <History />,
// //         },

// //       );
// //     }


// //     return items;
// //   }, [user?.role, user?.user_id]);

// //   /* =========================================================
// //      SIDEBAR DIMENSIONS
// //   ========================================================= */

// //   const sidebarWidth = sidebarCollapsed
// //     ? SIDEBAR_COLLAPSED_WIDTH
// //     : SIDEBAR_EXPANDED_WIDTH;

// //   /* =========================================================
// //      RENDER
// //   ========================================================= */

// //   return (
// //     <>
// //       {/* =====================================================
// //           DESKTOP SIDEBAR
// //       ===================================================== */}

// //       <aside
// //         className={`
// //           fixed
// //           left-0
// //           top-0
// //           bottom-0
// //           z-[90]

// //           hidden
// //           md:flex
// //           flex-col

// //           overflow-visible

// //           bg-[#0d1b2d]
// //           text-white

// //           shadow-[8px_0_30px_rgba(15,23,42,0.10)]

// //           ${sidebarReady
// //             ? "transition-[width] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width]"
// //             : "transition-none"
// //           }
// //         `}
// //         style={{
// //           width: `${sidebarWidth}px`,
// //         }}
// //       >
// //         {/* ===================================================
// //             LOGO
// //         =================================================== */}

// //         <div
// //           className={`
// //             relative
// //             flex
// //             h-[64px]
// //             shrink-0
// //             items-center

// //             border-b
// //             border-white/[0.07]

// //             ${sidebarCollapsed
// //               ? "justify-center"
// //               : "px-5"
// //             }
// //           `}
// //         >
// //           <div
// //             className="
// //               absolute
// //               inset-x-0
// //               bottom-0
// //               h-px
// //               bg-gradient-to-r
// //               from-transparent
// //               via-red-500/30
// //               to-transparent
// //             "
// //           />

// //           <img
// //             src={
// //               sidebarCollapsed
// //                 ? collapsedLogo
// //                 : expandedLogo
// //             }
// //             alt="MAKPOWER"
// //             onClick={() => navigate("/")}
// //             draggable="false"
// //             className={`
// //               cursor-pointer
// //               object-contain
// //               select-none

// //               transition-transform
// //               duration-200

// //               hover:scale-[1.02]

// //               ${sidebarCollapsed
// //                 ? "h-auto w-[40px]"
// //                 : "h-auto w-[136px]"
// //               }
// //             `}
// //           />
// //         </div>

// //         {/* ===================================================
// //             FLOATING COLLAPSE BUTTON
// //         =================================================== */}

// //         <button
// //           type="button"
// //           onClick={handleSidebarToggle}
// //           disabled={isAlwaysExpandedPage}
// //           aria-label={
// //             sidebarCollapsed
// //               ? "Expand sidebar"
// //               : "Collapse sidebar"
// //           }
// //           title={
// //             isAlwaysExpandedPage
// //               ? "Sidebar is always expanded on this page"
// //               : sidebarCollapsed
// //                 ? "Expand sidebar"
// //                 : "Collapse sidebar"
// //           }
// //           className={`
// //             group

// //             absolute
// //             right-[-19px]
// //             top-[44px]
// //             z-[150]

// //             flex
// //             h-[38px]
// //             w-[38px]
// //             items-center
// //             justify-center

// //             rounded-full

// //             border
// //             border-white/80

// //             bg-[#0d1b2d]
// //             text-white

// //             shadow-[0_6px_20px_rgba(15,23,42,0.30)]

// //             transition-all
// //             duration-200
// //             ease-out

// //             ${isAlwaysExpandedPage
// //               ? "cursor-not-allowed opacity-50"
// //               : `
// //                   cursor-pointer
// //                   hover:scale-105
// //                   hover:border-red-300
// //                   hover:bg-[#dc2626]
// //                   hover:shadow-[0_8px_22px_rgba(220,38,38,0.28)]
// //                   active:scale-95
// //                 `
// //             }
// //           `}
// //         >
// //           <span
// //             className="
// //               flex
// //               items-center
// //               justify-center
// //               transition-transform
// //               duration-200
// //               group-hover:scale-105
// //             "
// //           >
// //             {sidebarCollapsed ? (
// //               <PanelLeftOpen
// //                 size={17}
// //                 strokeWidth={2.2}
// //               />
// //             ) : (
// //               <PanelLeftClose
// //                 size={17}
// //                 strokeWidth={2.2}
// //               />
// //             )}
// //           </span>
// //         </button>

// //         {/* ===================================================
// //             NAVIGATION
// //         =================================================== */}

// //         <div className="flex-1 overflow-y-auto px-2.5 py-5 scrollbar-thin">
// //           {!sidebarCollapsed && (
// //             <div className="mb-3 px-3">
// //               <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
// //                 Main Menu
// //               </p>
// //             </div>
// //           )}

// //           <div className="space-y-1">
// //             {navItems.map((item) => (
// //               <NavLink
// //                 key={item.path}
// //                 to={item.path}
// //                 end={item.end}
// //                 title={
// //                   sidebarCollapsed
// //                     ? item.label
// //                     : undefined
// //                 }
// //                 className={({ isActive }) =>
// //                   `
// //                     group
// //                     relative
// //                     flex
// //                     items-center
// //                     overflow-hidden
// //                     rounded-lg

// //                     transition-all
// //                     duration-150
// //                     ease-out

// //                     ${sidebarCollapsed
// //                     ? "justify-center px-2 py-3"
// //                     : "gap-3 px-3 py-2.5"
// //                   }

// //                     ${isActive
// //                     ? `
// //                           bg-gradient-to-r
// //                           from-red-500
// //                           to-orange-500
// //                           text-white

// //                           shadow-[0_6px_18px_rgba(239,68,68,0.20)]

// //                           before:absolute
// //                           before:left-0
// //                           before:top-1/2
// //                           before:h-6
// //                           before:w-[3px]
// //                           before:-translate-y-1/2
// //                           before:rounded-r-full
// //                           before:bg-white
// //                         `
// //                     : `
// //                           text-slate-300

// //                           hover:bg-white/[0.065]
// //                           hover:text-white

// //                           hover:translate-x-[1px]
// //                         `
// //                   }
// //                   `
// //                 }
// //               >
// //                 {/* Hover background glow */}
// //                 <span
// //                   className="
// //                     pointer-events-none
// //                     absolute
// //                     inset-0
// //                     rounded-lg
// //                     bg-gradient-to-r
// //                     from-red-500/[0.07]
// //                     to-orange-400/[0.03]
// //                     opacity-0
// //                     transition-opacity
// //                     duration-150
// //                     group-hover:opacity-100
// //                   "
// //                 />

// //                 <span
// //                   className="
// //                     relative
// //                     z-10
// //                     flex
// //                     h-5
// //                     w-5
// //                     shrink-0
// //                     items-center
// //                     justify-center
// //                     text-[14px]

// //                     transition-transform
// //                     duration-150
// //                     ease-out

// //                     group-hover:scale-110
// //                     group-active:scale-95
// //                   "
// //                 >
// //                   {item.icon}
// //                 </span>

// //                 {!sidebarCollapsed && (
// //                   <span
// //                     className="
// //                       relative
// //                       z-10
// //                       truncate
// //                       text-[11px]
// //                       font-semibold
// //                       tracking-[0.01em]
// //                     "
// //                   >
// //                     {item.label}
// //                   </span>
// //                 )}

// //                 {!sidebarCollapsed && (
// //                   <span
// //                     className="
// //                       pointer-events-none
// //                       absolute
// //                       right-3
// //                       h-1.5
// //                       w-1.5
// //                       rounded-full
// //                       bg-white
// //                       opacity-0
// //                       transition-all
// //                       duration-150
// //                       group-hover:translate-x-0
// //                       group-hover:opacity-40
// //                     "
// //                   />
// //                 )}
// //               </NavLink>
// //             ))}
// //           </div>
// //         </div>
// //       </aside>

// //       {/* =====================================================
// //           DESKTOP TOP HEADER
// //       ===================================================== */}

// //       <header
// //         className={`
// //           fixed
// //           right-0
// //           top-0
// //           z-[80]

// //           hidden
// //           h-[64px]
// //           items-center

// //           border-b
// //           border-slate-200/80

// //           bg-white/95
// //           backdrop-blur-sm

// //           shadow-[0_2px_12px_rgba(15,23,42,0.035)]

// //           md:flex

// //           ${sidebarReady
// //             ? "transition-[left] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[left]"
// //             : "transition-none"
// //           }
// //         `}
// //         style={{
// //           left: `${sidebarWidth}px`,
// //         }}
// //       >
// //         {/* ===================================================
// //             SEARCH
// //         =================================================== */}

// //         <div
// //           ref={searchRef}
// //           className="
// //             relative
// //             ml-5
// //             min-w-0
// //             flex-1
// //             max-w-[620px]
// //           "
// //         >
// //           <div className="group relative">
// //             <FaSearch
// //               className="
// //                 pointer-events-none
// //                 absolute
// //                 left-3.5
// //                 top-1/2
// //                 -translate-y-1/2

// //                 text-[11px]
// //                 text-slate-400

// //                 transition-all
// //                 duration-150

// //                 group-focus-within:scale-110
// //                 group-focus-within:text-red-500
// //               "
// //             />

// //             <input
// //               type="text"
// //               value={searchTerm}
// //               maxLength={30}
// //               onChange={(e) => {
// //                 setSearchTerm(e.target.value);
// //                 setSearchDropdownOpen(true);
// //               }}
// //               onFocus={() =>
// //                 setSearchDropdownOpen(true)
// //               }
// //               onKeyDown={(e) => {
// //                 if (e.key === "Escape") {
// //                   setSearchTerm("");
// //                   setSearchDropdownOpen(false);
// //                 }
// //               }}
// //               placeholder="Search by product, category or sale name..."
// //               className="
// //                 h-10
// //                 w-full
// //                 rounded-lg

// //                 border
// //                 border-slate-300

// //                 bg-slate-50/70

// //                 pl-10
// //                 pr-20

// //                 text-[11px]
// //                 font-medium
// //                 text-slate-700

// //                 outline-none

// //                 transition-all
// //                 duration-150

// //                 placeholder:text-slate-400

// //                 hover:border-slate-300
// //                 hover:bg-white

// //                 focus:border-red-300
// //                 focus:bg-white
// //                 focus:ring-4
// //                 focus:ring-red-500/[0.06]
// //               "
// //             />

// //             <span
// //               className="
// //                 pointer-events-none
// //                 absolute
// //                 right-2.5
// //                 top-1/2
// //                 -translate-y-1/2

// //                 rounded-md
// //                 border
// //                 border-slate-200
// //                 bg-white

// //                 px-2
// //                 py-1

// //                 text-[8px]
// //                 font-bold
// //                 text-slate-400

// //                 shadow-sm
// //               "
// //             >
// //               Ctrl + K
// //             </span>
// //           </div>

// //           {/* =================================================
// //               SEARCH RESULTS
// //           ================================================= */}

// //           {searchDropdownOpen &&
// //             searchTerm.trim() && (
// //               <div
// //                 className="
// //                   absolute
// //                   left-0
// //                   right-0
// //                   top-[48px]
// //                   z-[200]

// //                   max-h-[420px]
// //                   overflow-y-auto

// //                   rounded-xl

// //                   border
// //                   border-slate-200

// //                   bg-white

// //                   shadow-[0_20px_60px_rgba(15,23,42,0.13)]

// //                   animate-[searchDrop_.18s_ease-out]
// //                 "
// //               >
// //                 {isLoading ? (
// //                   <div className="p-6 text-center text-xs text-slate-400">
// //                     Loading products...
// //                   </div>
// //                 ) : searchResultsLimited.length ===
// //                   0 ? (
// //                   <div className="p-7 text-center">
// //                     <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-400">
// //                       <FaSearch size={12} />
// //                     </div>

// //                     <p className="text-xs font-bold text-slate-700">
// //                       No products found
// //                     </p>

// //                     <p className="mt-1 text-[9px] text-slate-400">
// //                       Try product name or sale name
// //                     </p>
// //                   </div>
// //                 ) : (
// //                   searchResultsLimited.map(
// //                     (product) => {
// //                       const currentStock =
// //                         getStockValue(product);

// //                       const outOfStock =
// //                         currentStock <=
// //                         (product.moq || 1);

// //                       return (
// //                         <div
// //                           key={
// //                             product.id +
// //                             product._displayName
// //                           }
// //                           className="
// //                             group
// //                             flex
// //                             items-center
// //                             justify-between
// //                             gap-3

// //                             border-b
// //                             border-slate-100

// //                             px-4
// //                             py-3

// //                             transition-all
// //                             duration-100

// //                             hover:bg-red-50/30
// //                             last:border-0
// //                           "
// //                         >
// //                           <button
// //                             type="button"
// //                             onClick={() => {
// //                               navigate(
// //                                 `/product/${product.id}`
// //                               );

// //                               setSearchDropdownOpen(
// //                                 false
// //                               );
// //                             }}
// //                             className="
// //                               min-w-0
// //                               flex-1
// //                               text-left
// //                             "
// //                           >
// //                             <div className="flex items-center gap-2">
// //                               <span className="truncate text-xs font-bold text-slate-800">
// //                                 {product._displayName}
// //                               </span>

// //                               <span
// //                                 className={`
// //                                   shrink-0
// //                                   rounded-full

// //                                   px-2
// //                                   py-0.5

// //                                   text-[8px]
// //                                   font-bold

// //                                   ${outOfStock
// //                                     ? "bg-red-50 text-red-600"
// //                                     : "bg-emerald-50 text-emerald-600"
// //                                   }
// //                                 `}
// //                               >
// //                                 {outOfStock
// //                                   ? "Out of Stock"
// //                                   : "In Stock"}

// //                               </span>

// //                               {hasScheme(
// //                                 product.id
// //                               ) && (
// //                                   <FaGift className="shrink-0 text-[10px] text-orange-500" />
// //                                 )}
// //                             </div>

// //                             <p className="mt-1 truncate text-[9px] font-medium text-slate-400">
// //                               {product.product_name}
// //                               {" · "}
// //                               {product.sub_category}
// //                             </p>
// //                           </button>

// //                           {(user?.role === "SS" ||
// //                             user?.role === "DS") && (
// //                               <div className="shrink-0">
// //                                 {isAdded(
// //                                   product.id
// //                                 ) ? (
// //                                   product.quantity_type ===
// //                                     "CARTOON" &&
// //                                     user?.role !== "DS" ? (
// //                                     <select
// //                                       value={
// //                                         cartoonSelection[
// //                                         product.id
// //                                         ] || 1
// //                                       }
// //                                       onChange={(e) =>
// //                                         updateCartoon(
// //                                           product.id,
// //                                           parseInt(
// //                                             e.target.value
// //                                           )
// //                                         )
// //                                       }
// //                                       className="
// //                                       rounded-lg
// //                                       border
// //                                       border-slate-200
// //                                       bg-white
// //                                       px-2
// //                                       py-1.5
// //                                       text-[9px]
// //                                       font-semibold
// //                                       outline-none

// //                                       focus:border-red-300
// //                                       focus:ring-2
// //                                       focus:ring-red-500/10
// //                                     "
// //                                     >
// //                                       {Array.from(
// //                                         {
// //                                           length: 100,
// //                                         },
// //                                         (_, index) =>
// //                                           index + 1
// //                                       ).map(
// //                                         (number) => (
// //                                           <option
// //                                             key={number}
// //                                             value={number}
// //                                           >
// //                                             {number} CTN
// //                                           </option>
// //                                         )
// //                                       )}
// //                                     </select>
// //                                   ) : (
// //                                     <input
// //                                       type="number"
// //                                       min="1"
// //                                       value={
// //                                         selectedProducts.find(
// //                                           (item) =>
// //                                             item.id ===
// //                                             product.id
// //                                         )?.quantity ||
// //                                         ""
// //                                       }
// //                                       onChange={(e) => {
// //                                         const value =
// //                                           e.target.value;

// //                                         if (
// //                                           value === ""
// //                                         ) {
// //                                           updateQuantity(
// //                                             product.id,
// //                                             ""
// //                                           );
// //                                           return;
// //                                         }

// //                                         const parsed =
// //                                           parseInt(
// //                                             value
// //                                           );

// //                                         if (
// //                                           !isNaN(parsed)
// //                                         ) {
// //                                           updateQuantity(
// //                                             product.id,
// //                                             parsed
// //                                           );
// //                                         }
// //                                       }}
// //                                       className="
// //                                       w-16
// //                                       rounded-lg
// //                                       border
// //                                       border-slate-200
// //                                       px-2
// //                                       py-1.5
// //                                       text-[10px]
// //                                       font-semibold
// //                                       outline-none

// //                                       focus:border-red-300
// //                                       focus:ring-2
// //                                       focus:ring-red-500/10
// //                                     "
// //                                     />
// //                                   )
// //                                 ) : (
// //                                   <button
// //                                     type="button"
// //                                     onClick={(e) => {
// //                                       e.stopPropagation();

// //                                       handleAddProduct(
// //                                         product
// //                                       );
// //                                     }}
// //                                     className="
// //                                     flex
// //                                     h-8
// //                                     w-8
// //                                     items-center
// //                                     justify-center

// //                                     rounded-lg

// //                                     bg-red-50
// //                                     text-red-500

// //                                     transition-all
// //                                     duration-150

// //                                     hover:scale-105
// //                                     hover:bg-red-100
// //                                     hover:text-red-600
// //                                     active:scale-95
// //                                   "
// //                                   >
// //                                     <FaPlus size={10} />
// //                                   </button>
// //                                 )}
// //                               </div>
// //                             )}
// //                           {canViewActualStock && (
// //   <span
// //     className="
// //       ml-2
// //       inline-flex
// //       items-center
// //       gap-1.5
// //       rounded-lg
// //       border
// //       border-blue-200
// //       bg-blue-50
// //       px-2.5
// //       py-1
// //       text-[10px]
// //       font-extrabold
// //       tabular-nums
// //       text-blue-700
// //       shadow
// //       whitespace-nowrap
// //     "
// //   >{Number(currentStock).toLocaleString("en-IN")} </span>
// // )}
// //                         </div>
// //                       );
// //                     }
// //                   )
// //                 )}
// //               </div>
// //             )}
// //         </div>

// //         {/* ===================================================
// //             RIGHT SIDE
// //         =================================================== */}

// //         <div className="ml-auto flex items-center gap-1.5 px-4">
// //           {/* =================================================
// //               CART
// //           ================================================= */}
// //           {/* =================================================
// //     REFRESH PRODUCTS
// // ================================================= */}

// // <button
// //   type="button"
// //   onClick={() => refetchProducts()}
// //   disabled={isProductsFetching}
// //   title="Refresh Products"
// //   aria-label="Refresh Products"
// //   className="
// //     group
// //     flex
// //     h-9
// //     w-9
// //     items-center
// //     justify-center
// //     rounded-full

// //     border
// //     border-red-100
// //     bg-red-50
// //     text-red-600

// //     transition-all
// //     duration-200

// //     hover:border-red-200
// //     hover:bg-white
// //     hover:text-red-700
// //     hover:shadow-sm
// //     cursor-pointer
// //     active:scale-90


// //   "
// // >
// //   <RefreshCw
// //     size={15}
// //     strokeWidth={2.2}
// //     className={`
// //       transition-transform
// //       duration-300
// //       ${isProductsFetching
// //         ? "animate-spin"
// //         : "group-hover:rotate-180"
// //       }
// //     `}
// //   />
// // </button>

// //           {(user?.role === "SS" ||
// //             user?.role === "DS") && (
// //               <NavLink
// //                 to="/cart"
// //                 title="Cart"
// //                 className="
// //                 group
// //                 relative

// //                 flex
// //                 h-10
// //                 w-10
// //                 items-center
// //                 justify-center

// //                 rounded-lg

// //                 text-slate-500

// //                 transition-all
// //                 duration-150

// //                 hover:bg-red-50
// //                 hover:text-red-500
// //                 active:scale-95
// //               "
// //               >
// //                 <FaShoppingCart
// //                   size={15}
// //                   className="
// //                   transition-transform
// //                   duration-150
// //                   group-hover:scale-110
// //                 "
// //                 />

// //                 {cartCount > 0 && (
// //                   <span
// //                     className="
// //                     absolute
// //                     right-0.5
// //                     top-0.5

// //                     flex
// //                     h-4
// //                     min-w-4
// //                     items-center
// //                     justify-center

// //                     rounded-full

// //                     bg-red-500

// //                     px-1

// //                     text-[8px]
// //                     font-extrabold
// //                     text-white

// //                     shadow-sm

// //                     animate-[badgePop_.18s_ease-out]
// //                   "
// //                   >
// //                     {cartCount}
// //                   </span>
// //                 )}
// //               </NavLink>
// //             )}

// //           {/* =================================================
// //               NOTIFICATION
// //           ================================================= */}
// //           {(user?.role === "ADMIN" || user?.role === "CRM" || user?.role === "HR") && (
// //             <InactiveStockNotification />
// //           )}
// //           {/* =================================================
// //               PROFILE
// //           ================================================= */}

// //           <div
// //             ref={profileRef}
// //             className="relative"
// //           >
// //             <button
// //               type="button"
// //               onClick={() =>
// //                 setProfileDropdownOpen(
// //                   (current) => !current
// //                 )
// //               }
// //               className="
// //                 group
// //                 flex
// //                 items-center
// //                 gap-2

// //                 rounded-xl

// //                 border
// //                 border-transparent

// //                 px-2
// //                 py-1.5

// //                 transition-all
// //                 duration-150

// //                 hover:border-slate-200
// //                 hover:bg-slate-50
// //                 active:scale-[0.98]
// //               "
// //             >
// //               <div
// //                 className="
// //                   flex
// //                   h-[30px]
// //                   w-[30px]
// //                   items-center
// //                   justify-center

// //                   rounded-full

// //                   bg-gradient-to-br
// //                   from-slate-700
// //                   to-slate-500

// //                   text-white

// //                   shadow-sm

// //                   transition-transform
// //                   duration-150

// //                   group-hover:scale-105
// //                 "
// //               >
// //                 <FaUserCircle className="text-[29px] text-white/90" />
// //               </div>

// //               <div className="hidden text-left lg:block">
// //                 <p className="max-w-[130px] truncate text-[11px] font-bold text-slate-800">
// //                   {user?.name}
// //                 </p>

// //                 <p className="text-[8px] font-semibold text-slate-400">
// //                   {user?.role}
// //                 </p>
// //               </div>
// //             </button>

// //             {profileDropdownOpen && (
// //               <div
// //                 className="
// //                   absolute
// //                   right-0
// //                   top-[50px]
// //                   z-[200]

// //                   w-56

// //                   overflow-hidden

// //                   rounded-xl

// //                   border
// //                   border-slate-200

// //                   bg-white

// //                   shadow-[0_20px_50px_rgba(15,23,42,0.14)]

// //                   animate-[searchDrop_.18s_ease-out]
// //                 "
// //               >
// //                 <div
// //                   className="
// //                     border-b
// //                     border-slate-100

// //                     bg-gradient-to-br
// //                     from-slate-50
// //                     to-white

// //                     px-4
// //                     py-4
// //                   "
// //                 >
// //                   <p className="text-[11px] font-extrabold text-slate-800">
// //                     {user?.name}
// //                   </p>

// //                   <p className="mt-0.5 text-[9px] font-semibold text-slate-400">
// //                     {user?.role}
// //                   </p>

// //                   <p className="mt-1.5 text-[9px] text-slate-500">
// //                     ID: {user?.user_id}
// //                   </p>
// //                 </div>

// //                 {user?.role === "ADMIN" && (
// //                   <button
// //                     type="button"
// //                     onClick={() => {
// //                       navigate("/setting");
// //                       setProfileDropdownOpen(
// //                         false
// //                       );
// //                     }}
// //                     className="
// //                       group
// //                       flex
// //                       w-full
// //                       items-center
// //                       gap-3

// //                       px-4
// //                       py-3

// //                       text-left

// //                       text-[10px]
// //                       font-semibold
// //                       text-slate-600

// //                       transition-all
// //                       duration-150

// //                       hover:bg-slate-50
// //                       hover:text-slate-900
// //                     "
// //                   >
// //                     <span
// //                       className="
// //                         transition-transform
// //                         duration-150
// //                         group-hover:rotate-45
// //                       "
// //                     >
// //                       <FaCog />
// //                     </span>

// //                     Settings
// //                   </button>
// //                 )}

// //                 <button
// //                   type="button"
// //                   onClick={handleLogout}
// //                   className="
// //                     group
// //                     flex
// //                     w-full
// //                     items-center
// //                     gap-3

// //                     border-t
// //                     border-slate-100

// //                     px-4
// //                     py-3

// //                     text-left

// //                     text-[10px]
// //                     font-bold
// //                     text-red-500

// //                     transition-all
// //                     duration-150

// //                     hover:bg-red-50
// //                     hover:text-red-600
// //                   "
// //                 >
// //                   <FaSignOutAlt
// //                     className="
// //                       transition-transform
// //                       duration-150
// //                       group-hover:translate-x-0.5
// //                     "
// //                   />

// //                   Logout
// //                 </button>
// //               </div>
// //             )}
// //           </div>

// //           {/* =================================================
// //               MORE
// //           ================================================= */}

// //           <button
// //             type="button"
// //             className="
// //               group
// //               flex
// //               h-9
// //               w-9
// //               items-center
// //               justify-center

// //               rounded-lg

// //               text-slate-400

// //               transition-all
// //               duration-150

// //               hover:bg-slate-50
// //               hover:text-slate-700
// //               active:scale-95
// //             "
// //           >
// //             <MoreVertical
// //               size={16}
// //               className="
// //                 transition-transform
// //                 duration-150
// //                 group-hover:scale-110
// //               "
// //             />
// //           </button>
// //         </div>
// //       </header>

// //       {/* =====================================================
// //           GLOBAL NAVBAR ANIMATION
// //       ===================================================== */}

// //       <style>
// //         {`
// //           @keyframes searchDrop {
// //             from {
// //               opacity: 0;
// //               transform: translateY(-5px) scale(.99);
// //             }

// //             to {
// //               opacity: 1;
// //               transform: translateY(0) scale(1);
// //             }
// //           }

// //           @keyframes badgePop {
// //             from {
// //               opacity: 0;
// //               transform: scale(.7);
// //             }

// //             to {
// //               opacity: 1;
// //               transform: scale(1);
// //             }
// //           }

// //           @media (prefers-reduced-motion: reduce) {
// //             *,
// //             *::before,
// //             *::after {
// //               animation-duration: 0.01ms !important;
// //               animation-iteration-count: 1 !important;
// //               transition-duration: 0.01ms !important;
// //             }
// //           }
// //         `}
// //       </style>
// //     </>
// //   );
// // }



























// import {
//   NavLink,
//   useNavigate,
//   useLocation,
// } from "react-router-dom";

// import { useAuth } from "../context/AuthContext";

// import {
//   FaHome,
//   FaGift,
//   FaUsers,
//   FaBoxOpen,
//   FaHistory,
//   FaList,
//   FaPlus,
//   FaChartLine,
//   FaRoute,
//   FaCommentDots,
//   FaUserTie,
//   FaTag,
//   FaClipboardList,
//   FaTruck,
//   FaTools,
//   FaBookOpen,
//   FaImage,
//   FaBox,
// } from "react-icons/fa";

// import {
//   ArrowLeft,
//   Search,
//   X,
//   MoreVertical,
//   Tags,
//   PanelLeftClose,
//   PanelLeftOpen,
//   RefreshCw,
//   Boxes,
//   History,
//   ShoppingCart,
//   User,
//   Settings,
//   LogOut,
// } from "lucide-react";

// import {
//   useState,
//   useRef,
//   useEffect,
//   useLayoutEffect,
//   useMemo,
// } from "react";

// import { useCachedProducts } from "../hooks/useCachedProducts";
// import { useSchemes } from "../hooks/useSchemes";
// import useFuseSearch from "../hooks/useFuseSearch";

// import collapsedLogo from "../assets/images/makpower_image.webp";
// import expandedLogo from "../assets/images/sidebar_logo.webp";

// import { useSelectedProducts } from "../hooks/useSelectedProducts";
// import { useStock } from "../context/StockContext";
// import InactiveStockNotification from "./InactiveStockNotification";

// /* =========================================================
//    CONSTANTS
// ========================================================= */

// const EXCLUDED_CATEGORIES = new Set([
//   "SPEAKER PCB",
//   "SPEAKER PACKING",
//   "SPEAKER HOUSING",
// ]);

// const PRICE_MANAGEMENT_ALLOWED_USER_IDS = new Set([
//   "CRM0002",
//   "AD0001",
//   "CRM0004",
// ]);

// const SIDEBAR_COLLAPSED_WIDTH = 64;
// const SIDEBAR_EXPANDED_WIDTH = 190;

// /* =========================================================
//    COMPONENT
// ========================================================= */

// export default function Navbar({
//   sidebarCollapsed,
//   setSidebarCollapsed,
// }) {
//   const { user, logout } = useAuth();
//   const canViewActualStock =
//     String(user?.user_id || "").trim().toUpperCase() === "RW0001";

//   const navigate = useNavigate();
//   const location = useLocation();

//   const { getStockValue } = useStock();

//   /* =========================================================
//      UI STATE
//   ========================================================= */

//   const [profileDropdownOpen, setProfileDropdownOpen] =
//     useState(false);

//   const [searchTerm, setSearchTerm] = useState("");

//   const [searchDropdownOpen, setSearchDropdownOpen] =
//     useState(false);

//   const [searchHighlight, setSearchHighlight] = useState(0);

//   const [cartCount, setCartCount] = useState(0);

//   const [sidebarReady, setSidebarReady] = useState(false);

//   /* =========================================================
//      REFS
//   ========================================================= */

//   const profileRef = useRef(null);
//   const searchRef = useRef(null);
//   const searchInputRef = useRef(null);
//   const searchItemRefs = useRef([]);

//   /* =========================================================
//      SELECTED PRODUCTS
//   ========================================================= */

//   const {
//     selectedProducts,
//     addProduct,
//     updateQuantity,
//     updateCartoon,
//     cartoonSelection,
//   } = useSelectedProducts();

//   /* =========================================================
//      PRODUCTS
//   ========================================================= */

//   const {
//     data: allProductsRaw = [],
//     isLoading,
//     refetch: refetchProducts,
//     isFetching: isProductsFetching,
//   } = useCachedProducts();

//   const { data: schemes = [] } = useSchemes();

//   /* =========================================================
//      SPECIAL EXPANDED PAGES
//   ========================================================= */

//   const isAlwaysCollapsedPage = useMemo(
//     () =>
//       location.pathname === "/products" ||
//        location.pathname.startsWith("/crm/orders/") ||
      
//       location.pathname === "/user-schemes",
//     [location.pathname]
//   );

//   /* =========================================================
//      PRODUCTS
//   ========================================================= */

//   const allProducts = useMemo(() => {
//     if (!Array.isArray(allProductsRaw)) {
//       return [];
//     }

//     return allProductsRaw
//       .map((product) => ({
//         ...product,
//         id: product.id ?? product.product_id,
//       }))
//       .filter((product) => product.is_active === true)
//       .filter((product) => {
//         const category = String(product.sub_category || "")
//           .trim()
//           .toUpperCase();

//         return !EXCLUDED_CATEGORIES.has(category);
//       });
//   }, [allProductsRaw]);

//   /* =========================================================
//      SEARCH
//   ========================================================= */

//   const fuseResults = useFuseSearch(allProducts, searchTerm, {
//     keys: ["sub_category", "sale_names", "product_name"],
//     threshold: 0.3,
//   });

//   const searchResults = useMemo(() => {
//     const query = searchTerm.trim();

//     if (!query) {
//       return [];
//     }

//     const uniqueResults = new Map();
//     const lowerSearch = query.toLowerCase();

//     (fuseResults || []).forEach((product) => {
//       const category = String(product.sub_category || "")
//         .trim()
//         .toUpperCase();

//       if (EXCLUDED_CATEGORIES.has(category)) {
//         return;
//       }

//       const matchedSaleName = Array.isArray(product.sale_names)
//         ? product.sale_names.find((name) =>
//           String(name).toLowerCase().includes(lowerSearch)
//         )
//         : null;

//       const productNameMatch = product.product_name
//         ?.toLowerCase()
//         .includes(lowerSearch);

//       const categoryMatch = product.sub_category
//         ?.toLowerCase()
//         .includes(lowerSearch);

//       const matchFound =
//         productNameMatch || categoryMatch || !!matchedSaleName;

//       if (matchFound) {
//         uniqueResults.set(product.id, {
//           ...product,
//           _displayName: matchedSaleName || product.product_name,
//         });
//       }
//     });

//     return Array.from(uniqueResults.values());
//   }, [fuseResults, searchTerm]);

//   const searchResultsLimited = useMemo(
//     () => searchResults.slice(0, 8),
//     [searchResults]
//   );

//   useEffect(() => {
//     setSearchHighlight(0);
//   }, [searchTerm, searchDropdownOpen]);

//   useEffect(() => {
//     if (!searchDropdownOpen) return;
//     searchItemRefs.current[searchHighlight]?.scrollIntoView({
//       block: "nearest",
//     });
//   }, [searchHighlight, searchDropdownOpen]);

//   /* =========================================================
//      HELPERS
//   ========================================================= */

//   const hasScheme = (productId) =>
//     schemes.some(
//       (scheme) =>
//         Array.isArray(scheme.conditions) &&
//         scheme.conditions.some(
//           (condition) => condition.product === productId
//         )
//     );

//   const isAdded = (id) =>
//     selectedProducts.some((product) => product.id === id);

//   const openSearchProduct = (product) => {
//     if (!product?.id) return;
//     navigate(`/product/${product.id}`);
//     setSearchDropdownOpen(false);
//   };

//   const handleGoBack = () => {
//     if (window.history.length > 1) {
//       navigate(-1);
//     } else {
//       navigate("/");
//     }
//   };

//   /* =========================================================
//      LOGOUT
//   ========================================================= */

//   const handleLogout = () => {
//     logout(() => {
//       navigate("/login");
//     });
//   };

//   /* =========================================================
//      ADD PRODUCT
//   ========================================================= */

//   const handleAddProduct = (product) => {
//     if (isAdded(product.id)) {
//       return;
//     }

//     const isDS = user?.role === "DS";
//     const moq = product.moq || 1;

//     const initialQty = isDS
//       ? 1
//       : product.cartoon_size && product.cartoon_size > 1
//         ? product.cartoon_size
//         : moq;

//     addProduct({
//       ...product,
//       quantity: initialQty,
//     });
//   };

//   /* =========================================================
//      SIDEBAR ROUTE BEHAVIOR
//   ========================================================= */

//   useLayoutEffect(() => {
//     if (isAlwaysCollapsedPage) {
//       if (sidebarCollapsed !== true) {
//         setSidebarCollapsed(true);
//       }
//     } else {
//       if (sidebarCollapsed !== false) {
//         setSidebarCollapsed(false);
//       }
//     }

//     setSidebarReady(true);

//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [location.pathname, isAlwaysCollapsedPage, setSidebarCollapsed]);

//   const handleSidebarToggle = () => {
//     if (isAlwaysCollapsedPage) {
//       return;
//     }

//     setSidebarCollapsed((current) => !current);
//   };

//   /* =========================================================
//      KEYBOARD SHORTCUTS (CTRL+K, ALT+LEFT)
//   ========================================================= */

//   useEffect(() => {
//     const onKeyDown = (event) => {
//       if (
//         (event.ctrlKey || event.metaKey) &&
//         event.key.toLowerCase() === "k"
//       ) {
//         event.preventDefault();
//         searchInputRef.current?.focus();
//         searchInputRef.current?.select();
//         if (searchTerm.trim()) {
//           setSearchDropdownOpen(true);
//         }
//         return;
//       }

//       if (event.altKey && event.key === "ArrowLeft") {
//         event.preventDefault();
//         handleGoBack();
//       }
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [searchTerm]);

//   /* =========================================================
//      CART COUNT
//   ========================================================= */

//   useEffect(() => {
//     if (user?.role !== "SS" && user?.role !== "DS") {
//       return;
//     }

//     const updateCart = () => {
//       try {
//         const saved = localStorage.getItem("selectedProducts");
//         const parsed = saved ? JSON.parse(saved) : [];
//         setCartCount(Array.isArray(parsed) ? parsed.length : 0);
//       } catch {
//         setCartCount(0);
//       }
//     };

//     updateCart();
//     const interval = setInterval(updateCart, 500);
//     return () => clearInterval(interval);
//   }, [user?.role]);

//   /* =========================================================
//      CLOSE DROPDOWNS
//   ========================================================= */

//   useEffect(() => {
//     const handler = (event) => {
//       if (
//         profileRef.current &&
//         !profileRef.current.contains(event.target)
//       ) {
//         setProfileDropdownOpen(false);
//       }

//       if (
//         searchRef.current &&
//         !searchRef.current.contains(event.target)
//       ) {
//         setSearchDropdownOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   /* =========================================================
//      ROLE NAVIGATION
//   ========================================================= */

//   const navItems = useMemo(() => {
//     const items = [];

//     if (user?.role === "ADMIN") {
//       items.push(
//         { label: "Dashboard", path: "/", icon: <FaHome /> },
//         { label: "Products", path: "/products", icon: <FaBoxOpen /> },
//         { label: "Price Management", path: "/price-management", icon: <Tags /> },
//         { label: "Sale Name", path: "/sale-name", icon: <FaTag /> },
//         { label: "Schemes", path: "/schemes", icon: <FaGift /> },
//         { label: "Users", path: "/all-users/list", icon: <FaUsers /> },
//         { label: "All Orders", path: "/all/orders-history", icon: <FaClipboardList /> },
//         { label: "Dispatch", path: "/dispatch-entries", icon: <FaTruck /> },
//         { label: "Not In Stock", path: "/not-in-stock-reports", icon: <FaChartLine /> },
//         { label: "Track Orders", path: "/orders-tracking", icon: <FaRoute /> },
//         { label: "Catalogue", path: "/product-images-pdf", icon: <FaBookOpen /> }
//       );
//     }

//     if (user?.role === "CRM") {
//       items.push(
//         { label: "Dashboard", path: "/", icon: <FaHome /> },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Users", path: "/all-users/list", icon: <FaUsers /> },
//         { label: "ASM Management", path: "/asm-assignment", icon: <FaUserTie /> },
//         { label: "New Orders", path: "/crm/orders", icon: <FaClipboardList /> },
//         { label: "Remarks", path: "/remarks", icon: <FaCommentDots /> },
//         { label: "History", path: "/all/orders-history", icon: <FaHistory /> },
//         { label: "Track Orders", path: "/order-records", icon: <FaRoute /> },
//         { label: "Not In Stock", path: "/not-in-stock-reports", icon: <FaChartLine /> },
//         { label: "Catalogue", path: "/product-images-pdf", icon: <FaBookOpen /> },
//         {
//           label: "Spare Parts",
//           path: "/category/Spare%20parts/subcategories",
//           icon: <FaTools />,
//         }
//       );

//       if (
//         PRICE_MANAGEMENT_ALLOWED_USER_IDS.has(
//           String(user?.user_id || "").trim().toUpperCase()
//         )
//       ) {
//         items.push({
//           label: "Price Management",
//           path: "/price-management",
//           icon: <Tags />,
//         });
//       }
//     }

//     if (user?.role === "ASM") {
//       items.push(
//         { label: "ASM Dashboard", path: "/asm", icon: <FaHome /> },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> }
//       );
//     }

//     if (user?.role === "DS") {
//       items.push(
//         { label: "Dashboard", path: "/", icon: <FaHome /> },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> },
//         { label: "Orders", path: "/ds/my-orders", icon: <FaClipboardList /> }
//       );
//     }

//     if (user?.role === "SS") {
//       items.push(
//         { label: "Dashboard", path: "/", icon: <FaHome /> },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Orders", path: "/ss/history", icon: <FaClipboardList /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> }
//       );
//     }

//     if (user?.role === "HR") {
//       items.push(
//         { label: "Dashboard", path: "/home", icon: <FaHome /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Orders", path: "/remarks", icon: <FaClipboardList /> }
//       );
//     }

//     if (["AC", "PUR", "REJ"].includes(user?.role)) {
//       items.push(
//         { label: "Dashboard", path: "/documents", icon: <FaHome />, end: true },
//         { label: "Galary", path: "/documents/list", icon: <FaImage /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> }
//       );
//     }

//     if (user?.role === "RW") {
//       items.push(
//         { label: "Dashboard", path: "/home", icon: <FaHome />, end: true },
//         { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
//         { label: "Galary", path: "/documents/list", icon: <FaImage /> },
//         { label: "Usage", path: "/product-usage", icon: <FaBox /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> }
//       );
//     }

//     if (user?.role === "DIS") {
//       items.push(
//         { label: "Dashboard", path: "/fg-ims", icon: <FaHome />, end: true },
//         { label: "Galary", path: "/documents/list", icon: <FaImage /> },
//         { label: "Categories", path: "/all-categories", icon: <FaList /> },
//         { label: "Dispatch", path: "/fg-ims/dispatch", icon: <FaTruck /> },
//         { label: "In & Out", path: "/fg-ims/ledger", icon: <Boxes /> },
//         { label: "History", path: "/fg-ims/dispatch-history", icon: <History /> }
//       );
//     }

//     return items;
//   }, [user?.role, user?.user_id]);

//   const sidebarWidth = sidebarCollapsed
//     ? SIDEBAR_COLLAPSED_WIDTH
//     : SIDEBAR_EXPANDED_WIDTH;

//   const handleSearchKeyDown = (event) => {
//     if (event.key === "ArrowDown") {
//       if (!searchResultsLimited.length) return;
//       event.preventDefault();
//       setSearchDropdownOpen(true);
//       setSearchHighlight((prev) =>
//         Math.min(prev + 1, searchResultsLimited.length - 1)
//       );
//       return;
//     }

//     if (event.key === "ArrowUp") {
//       if (!searchResultsLimited.length) return;
//       event.preventDefault();
//       setSearchDropdownOpen(true);
//       setSearchHighlight((prev) => Math.max(prev - 1, 0));
//       return;
//     }

//     if (event.key === "Enter") {
//       const target =
//         searchResultsLimited[searchHighlight] || searchResultsLimited[0];
//       if (searchDropdownOpen && target) {
//         event.preventDefault();
//         openSearchProduct(target);
//       }
//       return;
//     }

//     if (event.key === "Escape") {
//       event.preventDefault();
//       setSearchTerm("");
//       setSearchDropdownOpen(false);
//       setSearchHighlight(0);
//     }
//   };

//   return (
//     <>
//       {/* =====================================================
//           DESKTOP SIDEBAR
//       ===================================================== */}
//       <aside
//         className={`
//           fixed left-0 top-0 bottom-0 z-[90]
//           hidden md:flex flex-col overflow-visible
//           border-r border-slate-300
//           bg-[#0d1b2d] text-white
//           ${sidebarReady
//             ? "transition-[width] duration-150 ease-out will-change-[width]"
//             : "transition-none"
//           }
//         `}
//         style={{ width: `${sidebarWidth}px` }}
//       >
//         {/* Logo */}
//         <div
//           className={`
//             relative flex h-[52px] shrink-0 items-center
//             border-b border-white/10 bg-[#091321]
//             ${sidebarCollapsed ? "justify-center" : "px-4"}
//           `}
//         >
//           <img
//             src={sidebarCollapsed ? collapsedLogo : expandedLogo}
//             alt="MAKPOWER"
//             onClick={() => navigate("/")}
//             draggable="false"
//             className={`
//               cursor-pointer object-contain select-none
//               ${sidebarCollapsed ? "h-auto w-[32px]" : "h-auto w-[120px]"}
//             `}
//           />
//         </div>

//         {/* Toggle */}
//         <button
//           type="button"
//           onClick={handleSidebarToggle}
//           disabled={isAlwaysCollapsedPage}
//           aria-label={
//             sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
//           }
//           title={
//             isAlwaysCollapsedPage
//               ? "Sidebar is always collapsed on this page"
//               : sidebarCollapsed
//                 ? "Expand sidebar"
//                 : "Collapse sidebar"
//           }
//           className={`
//             absolute -right-[12px] top-[50px] z-[150]
//             flex h-[24px] w-[24px] items-center justify-center
//             rounded-[4px] border border-slate-400
//             bg-[#162942] text-slate-100 shadow-xs
//             ${isAlwaysCollapsedPage
//               ? "cursor-not-allowed opacity-40"
//               : "cursor-pointer hover:border-white hover:bg-[#ea580c] hover:text-white"
//             }
//           `}
//         >
//           {sidebarCollapsed ? (
//             <PanelLeftOpen size={12} strokeWidth={2.2} />
//           ) : (
//             <PanelLeftClose size={12} strokeWidth={2.2} />
//           )}
//         </button>

//         {/* Nav */}
//         <div className="flex-1 overflow-y-auto px-2 py-2.5 scrollbar-thin">
//           {!sidebarCollapsed && (
//             <p className="mb-1.5 px-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
//               Main Menu
//             </p>
//           )}

//           <div className="space-y-0.5">
//             {navItems.map((item) => (
//               <NavLink
//                 key={item.path}
//                 to={item.path}
//                 end={item.end}
//                 title={sidebarCollapsed ? item.label : undefined}
//                 className={({ isActive }) =>
//                   `
//                     group relative flex items-center
//                     rounded-[4px] text-[11px] font-semibold
//                     transition-colors duration-100
//                     ${sidebarCollapsed
//                     ? "justify-center px-1.5 py-2"
//                     : "gap-2.5 px-2.5 py-1.5"
//                   }
//                     ${isActive
//                     ? "bg-[#ea580c] text-white"
//                     : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
//                   }
//                   `
//                 }
//               >
//                 <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[12.5px]">
//                   {item.icon}
//                 </span>
//                 {!sidebarCollapsed && (
//                   <span className="truncate">{item.label}</span>
//                 )}
//               </NavLink>
//             ))}
//           </div>
//         </div>
//       </aside>

//       {/* =====================================================
//           DESKTOP TOP HEADER (LIGHTWEIGHT & CRISP)
//       ===================================================== */}
//       <header
//         className={`
//           fixed right-0 top-0 z-[80]
//           hidden h-[52px] items-center justify-between gap-2.5
//           border-b border-slate-300
//           bg-white px-3 md:flex
//           ${sidebarReady
//             ? "transition-[left] duration-150 ease-out will-change-[left]"
//             : "transition-none"
//           }
//         `}
//         style={{ left: `${sidebarWidth}px` }}
//       >
//         {/* Left: Back Button + Search */}
//         <div className="flex min-w-0 flex-1 items-center gap-3">
//           <button
//             type="button"
//             onClick={handleGoBack}
//             title="Go back (Alt + ←)"
//             aria-label="Go back"
//             className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[4px] border border-slate-400 bg-slate-50/70 text-slate-700 transition hover:border-slate-400 hover:bg-slate-900 hover:text-white active:scale-95 cursor-pointer"
//           >
//             <ArrowLeft size={14} strokeWidth={2.2} />
//           </button>

//           <div
//             ref={searchRef}
//             className="relative min-w-0 flex-1 max-w-[520px]"
//           >
//             <div className="relative flex items-center">
//               <Search
//                 size={13}
//                 className="pointer-events-none absolute left-2.5 text-slate-400"
//               />

//               <input
//                 ref={searchInputRef}
//                 type="text"
//                 value={searchTerm}
//                 maxLength={30}
//                 onChange={(e) => {
//                   setSearchTerm(e.target.value);
//                   setSearchDropdownOpen(true);
//                 }}
//                 onFocus={() => {
//                   if (searchTerm.trim()) {
//                     setSearchDropdownOpen(true);
//                   }
//                 }}
//                 onKeyDown={handleSearchKeyDown}
//                 placeholder="Search by product, category or sale name..."
//                 autoComplete="off"
//                 className="
//                   h-[32px] w-full rounded-[4px]
//                   border border-slate-400 bg-slate-50/60
//                   pl-8 pr-16 text-[11.5px] font-medium text-slate-900
//                   outline-none placeholder:text-slate-400
//                   focus:border-[#1a73e8] focus:bg-white focus:ring-2 focus:ring-[#1a73e8]/15
//                 "
//               />

//               {searchTerm ? (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setSearchTerm("");
//                     setSearchDropdownOpen(false);
//                     searchInputRef.current?.focus();
//                   }}
//                   aria-label="Clear search"
//                   className="absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-[3px] text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
//                 >
//                   <X size={12} />
//                 </button>
//               ) : (
//                 <span className="pointer-events-none absolute right-2 rounded-[3px] border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">
//                   Ctrl+K
//                 </span>
//               )}
//             </div>

//             {/* Search Results Dropdown */}
//             {searchDropdownOpen && searchTerm.trim() && (
//               <div
//                 role="listbox"
//                 className="absolute left-0 right-0 top-[38px] z-[200] max-h-[380px] overflow-y-auto rounded-[4px] border border-slate-300 bg-white shadow-xl"
//               >
//                 {isLoading ? (
//                   <div className="p-3.5 text-center text-[11px] text-slate-500">
//                     Loading products...
//                   </div>
//                 ) : searchResultsLimited.length === 0 ? (
//                   <div className="p-4 text-center">
//                     <p className="text-[11.5px] font-bold text-slate-800">
//                       No products found
//                     </p>
//                     <p className="mt-0.5 text-[10px] text-slate-400">
//                       Try product name or sale name
//                     </p>
//                   </div>
//                 ) : (
//                   searchResultsLimited.map((product, index) => {
//                     const currentStock = getStockValue(product);
//                     const outOfStock = currentStock <= (product.moq || 1);
//                     const isHighlighted = index === searchHighlight;

//                     return (
//                       <div
//                         key={product.id + product._displayName}
//                         ref={(el) => {
//                           searchItemRefs.current[index] = el;
//                         }}
//                         role="option"
//                         aria-selected={isHighlighted}
//                         onMouseEnter={() => setSearchHighlight(index)}
//                         className={`flex items-center justify-between gap-2.5 border-b border-slate-100 px-3 py-2 last:border-0 ${isHighlighted ? "bg-[#eff6ff]" : "hover:bg-slate-50"
//                           }`}
//                       >
//                         <button
//                           type="button"
//                           onClick={() => openSearchProduct(product)}
//                           className="min-w-0 flex-1 text-left cursor-pointer"
//                         >
//                           <div className="flex items-center gap-2">
//                             <span
//                               className={`truncate text-[11.5px] font-bold ${isHighlighted ? "text-[#0b57d0]" : "text-slate-900"
//                                 }`}
//                             >
//                               {product._displayName}
//                             </span>

//                             <span
//                               className={`shrink-0 rounded-[3px] px-1.5 py-0.5 text-[8.5px] font-bold ${outOfStock
//                                   ? "bg-rose-50 text-rose-700"
//                                   : "bg-emerald-50 text-emerald-700"
//                                 }`}
//                             >
//                               {outOfStock ? "Out of Stock" : "In Stock"}
//                             </span>

//                             {hasScheme(product.id) && (
//                               <FaGift className="shrink-0 text-[10px] text-orange-500" />
//                             )}
//                           </div>

//                           <p className="mt-0.5 truncate text-[9.5px] text-slate-500">
//                             {product.product_name} · {product.sub_category}
//                           </p>
//                         </button>

//                         {(user?.role === "SS" || user?.role === "DS") && (
//                           <div className="shrink-0">
//                             {isAdded(product.id) ? (
//                               product.quantity_type === "CARTOON" &&
//                                 user?.role !== "DS" ? (
//                                 <select
//                                   value={cartoonSelection[product.id] || 1}
//                                   onChange={(e) =>
//                                     updateCartoon(
//                                       product.id,
//                                       parseInt(e.target.value, 10)
//                                     )
//                                   }
//                                   className="rounded-[3px] border border-slate-300 bg-white px-1.5 py-1 text-[9.5px] font-semibold outline-none"
//                                 >
//                                   {Array.from(
//                                     { length: 100 },
//                                     (_, i) => i + 1
//                                   ).map((n) => (
//                                     <option key={n} value={n}>
//                                       {n} CTN
//                                     </option>
//                                   ))}
//                                 </select>
//                               ) : (
//                                 <input
//                                   type="number"
//                                   min="1"
//                                   value={
//                                     selectedProducts.find(
//                                       (item) => item.id === product.id
//                                     )?.quantity || ""
//                                   }
//                                   onChange={(e) => {
//                                     const v = e.target.value;
//                                     if (v === "") {
//                                       updateQuantity(product.id, "");
//                                       return;
//                                     }
//                                     const parsed = parseInt(v, 10);
//                                     if (!isNaN(parsed)) {
//                                       updateQuantity(product.id, parsed);
//                                     }
//                                   }}
//                                   className="w-16 rounded-[3px] border border-slate-300 px-1.5 py-1 text-[10px] font-semibold outline-none"
//                                 />
//                               )
//                             ) : (
//                               <button
//                                 type="button"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   handleAddProduct(product);
//                                 }}
//                                 className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
//                               >
//                                 <FaPlus size={10} />
//                               </button>
//                             )}
//                           </div>
//                         )}

//                         {canViewActualStock && (
//                           <span className="inline-flex items-center rounded-[3px] border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-blue-700 whitespace-nowrap">
//                             {Number(currentStock).toLocaleString("en-IN")}
//                           </span>
//                         )}
//                       </div>
//                     );
//                   })
//                 )}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Right Controls */}
//         <div className="flex items-center gap-1.5">
//           {/* Refresh */}
//           <button
//             type="button"
//             onClick={() => refetchProducts()}
//             disabled={isProductsFetching}
//             title="Refresh Products"
//             aria-label="Refresh Products"
//             className="flex h-[32px] w-[32px] items-center justify-center rounded-[4px] border border-slate-400 bg-white text-slate-700 transition hover:text-white hover:bg-black cursor-pointer"
//           >
//             <RefreshCw
//               size={14}
//               strokeWidth={2}
//               className={isProductsFetching ? "animate-spin" : ""}
//             />
//           </button>

//           {/* Cart */}
//           {(user?.role === "SS" || user?.role === "DS") && (
//             <NavLink
//               to="/cart"
//               title="Cart"
//               className="relative flex h-[32px] w-[32px] items-center justify-center rounded-[4px] border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
//             >
//               <ShoppingCart size={14} strokeWidth={2} />
//               {cartCount > 0 && (
//                 <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ea580c] px-1 text-[8.5px] font-bold text-white">
//                   {cartCount}
//                 </span>
//               )}
//             </NavLink>
//           )}

//           {/* Notification */}
//           {(user?.role === "ADMIN" ||
//             user?.role === "CRM" ||
//             user?.role === "HR") && <InactiveStockNotification />}

//           {/* Profile */}
//           <div ref={profileRef} className="relative">
//             <button
//               type="button"
//               onClick={() => setProfileDropdownOpen((c) => !c)}
//               className="flex h-[32px] items-center gap-2 rounded-[4px] border border-slate-300 bg-white px-2 text-left transition hover:bg-slate-50 cursor-pointer"
//             >
//               <span className="flex h-[22px] w-[22px] items-center justify-center rounded-[3px] bg-[#0d1b2d] text-white">
//                 <User size={12} strokeWidth={2.2} />
//               </span>

//               <div className="hidden leading-tight lg:block">
//                 <p className="max-w-[120px] truncate text-[10.5px] font-bold text-slate-900">
//                   {user?.name}
//                 </p>
//                 <p className="text-[8.5px] font-semibold uppercase text-slate-500">
//                   {user?.role}
//                 </p>
//               </div>
//             </button>

//             {profileDropdownOpen && (
//               <div className="absolute right-0 top-[38px] z-[200] w-52 overflow-hidden rounded-[4px] border border-slate-300 bg-white shadow-xl">
//                 <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
//                   <p className="text-[11px] font-bold text-slate-900">
//                     {user?.name}
//                   </p>
//                   <p className="text-[9px] font-semibold uppercase text-slate-500">
//                     {user?.role} · ID: {user?.user_id}
//                   </p>
//                 </div>

//                 {user?.role === "ADMIN" && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       navigate("/setting");
//                       setProfileDropdownOpen(false);
//                     }}
//                     className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
//                   >
//                     <Settings size={13} />
//                     Settings
//                   </button>
//                 )}

//                 <button
//                   type="button"
//                   onClick={handleLogout}
//                   className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
//                 >
//                   <LogOut size={13} />
//                   Logout
//                 </button>
//               </div>
//             )}
//           </div>

//           {/* More */}
//           <button
//             type="button"
//             aria-label="More options"
//             className="flex h-[32px] w-[30px] items-center justify-center rounded-[4px] border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
//           >
//             <MoreVertical size={14} />
//           </button>
//         </div>
//       </header>
//     </>
//   );
// }








import {
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
  FaHome,
  FaGift,
  FaUsers,
  FaBoxOpen,
  FaHistory,
  FaList,
  FaPlus,
  FaChartLine,
  FaRoute,
  FaCommentDots,
  FaUserTie,
  FaTag,
  FaClipboardList,
  FaTruck,
  FaTools,
  FaBookOpen,
  FaImage,
  FaBox,
} from "react-icons/fa";

import {
  ArrowLeft,
  Search,
  X,
  MoreVertical,
  Tags,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Boxes,
  History,
  ShoppingCart,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useMemo,
} from "react";

import { useCachedProducts } from "../hooks/useCachedProducts";
import { useSchemes } from "../hooks/useSchemes";
import useFuseSearch from "../hooks/useFuseSearch";

import collapsedLogo from "../assets/images/makpower_image.webp";
import expandedLogo from "../assets/images/sidebar_logo.webp";

import { useSelectedProducts } from "../hooks/useSelectedProducts";
import { useStock } from "../context/StockContext";
import InactiveStockNotification from "./InactiveStockNotification";

/* =========================================================
   CONSTANTS
========================================================= */

const EXCLUDED_CATEGORIES = new Set([
  "SPEAKER PCB",
  "SPEAKER PACKING",
  "SPEAKER HOUSING",
]);

const PRICE_MANAGEMENT_ALLOWED_USER_IDS = new Set([
  "CRM0002",
  "AD0001",
  "CRM0004",
]);

const SIDEBAR_COLLAPSED_WIDTH = 64;
const SIDEBAR_EXPANDED_WIDTH = 190;

const CART_STORAGE_KEY = "selectedProducts";
const CART_SYNC_EVENT = "makpower:cart-updated";

const keyOf = (item) => String(item?.id ?? item?.product_id ?? "");

/* =========================================================
   COMPONENT
========================================================= */

export default function Navbar({
  sidebarCollapsed,
  setSidebarCollapsed,
}) {
  const { user, logout } = useAuth();
  const canViewActualStock =
    String(user?.user_id || "").trim().toUpperCase() === "RW0001";

  const navigate = useNavigate();
  const location = useLocation();

  const { getStockValue } = useStock();

  /* =========================================================
     UI STATE
  ========================================================= */

  const [profileDropdownOpen, setProfileDropdownOpen] =
    useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [searchDropdownOpen, setSearchDropdownOpen] =
    useState(false);

  const [searchHighlight, setSearchHighlight] = useState(0);

  const [cartCount, setCartCount] = useState(0);

  const [sidebarReady, setSidebarReady] = useState(false);

  /* =========================================================
     REFS
  ========================================================= */

  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchItemRefs = useRef([]);

  /* =========================================================
     SELECTED PRODUCTS
  ========================================================= */

  const {
    selectedProducts,
    setSelectedProducts,
    addProduct,
    updateQuantity,
    updateCartoon,
    cartoonSelection,
  } = useSelectedProducts();

  /* =========================================================
     PRODUCTS
  ========================================================= */

  const {
    data: allProductsRaw = [],
    isLoading,
    refetch: refetchProducts,
    isFetching: isProductsFetching,
  } = useCachedProducts();

  const { data: schemes = [] } = useSchemes();

  /* =========================================================
     SPECIAL COLLAPSED PAGES
  ========================================================= */

  const isAlwaysCollapsedPage = useMemo(
    () =>
      location.pathname === "/products" ||
      location.pathname.startsWith("/crm/orders/"),
      
    [location.pathname]
  );

  /* =========================================================
     PRODUCTS
  ========================================================= */

  const allProducts = useMemo(() => {
    if (!Array.isArray(allProductsRaw)) {
      return [];
    }

    return allProductsRaw
      .map((product) => ({
        ...product,
        id: product.id ?? product.product_id,
        product_id: product.product_id ?? product.id,
      }))
      .filter((product) => product.is_active === true)
      .filter((product) => {
        const category = String(product.sub_category || "")
          .trim()
          .toUpperCase();

        return !EXCLUDED_CATEGORIES.has(category);
      });
  }, [allProductsRaw]);

  /* =========================================================
     SEARCH
  ========================================================= */

  const fuseResults = useFuseSearch(allProducts, searchTerm, {
    keys: ["sub_category", "sale_names", "product_name"],
    threshold: 0.3,
  });

  const searchResults = useMemo(() => {
    const query = searchTerm.trim();

    if (!query) {
      return [];
    }

    const uniqueResults = new Map();
    const lowerSearch = query.toLowerCase();

    (fuseResults || []).forEach((product) => {
      const category = String(product.sub_category || "")
        .trim()
        .toUpperCase();

      if (EXCLUDED_CATEGORIES.has(category)) {
        return;
      }

      const matchedSaleName = Array.isArray(product.sale_names)
        ? product.sale_names.find((name) =>
            String(name).toLowerCase().includes(lowerSearch)
          )
        : null;

      const productNameMatch = product.product_name
        ?.toLowerCase()
        .includes(lowerSearch);

      const categoryMatch = product.sub_category
        ?.toLowerCase()
        .includes(lowerSearch);

      const matchFound =
        productNameMatch || categoryMatch || !!matchedSaleName;

      const prodKey = keyOf(product);
      if (matchFound && prodKey) {
        uniqueResults.set(prodKey, {
          ...product,
          _displayName: matchedSaleName || product.product_name,
        });
      }
    });

    return Array.from(uniqueResults.values());
  }, [fuseResults, searchTerm]);

  const searchResultsLimited = useMemo(
    () => searchResults.slice(0, 8),
    [searchResults]
  );

  useEffect(() => {
    setSearchHighlight(0);
  }, [searchTerm, searchDropdownOpen]);

  useEffect(() => {
    if (!searchDropdownOpen) return;
    searchItemRefs.current[searchHighlight]?.scrollIntoView({
      block: "nearest",
    });
  }, [searchHighlight, searchDropdownOpen]);

  /* =========================================================
     HELPERS
  ========================================================= */

  const hasScheme = (productId) =>
    schemes.some(
      (scheme) =>
        Array.isArray(scheme.conditions) &&
        scheme.conditions.some(
          (condition) =>
            String(condition.product ?? "") === String(productId ?? "")
        )
    );

  const isAdded = (id) => {
    const target = String(id ?? "");
    return selectedProducts.some(
      (product) => keyOf(product) === target
    );
  };

  const findSelectedItem = (id) => {
    const target = String(id ?? "");
    return selectedProducts.find(
      (product) => keyOf(product) === target
    );
  };

  const openSearchProduct = (product) => {
    const prodKey = keyOf(product);
    if (!prodKey) return;
    navigate(`/product/${prodKey}`);
    setSearchDropdownOpen(false);
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const handleLogout = () => {
    logout(() => {
      navigate("/login");
    });
  };

  /* =========================================================
     ADD PRODUCT (SAFE, NO DUPLICATE / NO REMOVE)
  ========================================================= */

  const handleAddProduct = (product) => {
    const prodKey = keyOf(product);
    if (!prodKey) return;

    // Read latest cart from localStorage so concurrent updates never overwrite
    let currentCart = Array.isArray(selectedProducts)
      ? selectedProducts
      : [];
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) currentCart = parsed;
      }
    } catch {}

    const alreadyExists = currentCart.some(
      (item) => keyOf(item) === prodKey
    );
    if (alreadyExists) {
      setSelectedProducts(currentCart);
      return;
    }

    const isDS = user?.role === "DS";
    const moq = product.moq || 1;
    const initialQty = isDS
      ? 1
      : product.cartoon_size && product.cartoon_size > 1
        ? product.cartoon_size
        : moq;

    const newItem = {
      ...product,
      id: product.id ?? product.product_id,
      product_id: product.product_id ?? product.id,
      quantity: initialQty,
    };

    const nextCart = [...currentCart, newItem];
    setSelectedProducts(nextCart);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
    } catch {}
    setCartCount(nextCart.length);
    window.dispatchEvent(new Event(CART_SYNC_EVENT));
  };

  /* =========================================================
     SIDEBAR ROUTE BEHAVIOR
  ========================================================= */

  useLayoutEffect(() => {
    if (isAlwaysCollapsedPage) {
      if (sidebarCollapsed !== true) {
        setSidebarCollapsed(true);
      }
    } else {
      if (sidebarCollapsed !== false) {
        setSidebarCollapsed(false);
      }
    }

    setSidebarReady(true);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, isAlwaysCollapsedPage, setSidebarCollapsed]);

  const handleSidebarToggle = () => {
    if (isAlwaysCollapsedPage) {
      return;
    }

    setSidebarCollapsed((current) => !current);
  };

  /* =========================================================
     KEYBOARD SHORTCUTS (CTRL+K, ALT+LEFT)
  ========================================================= */

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        if (searchTerm.trim()) {
          setSearchDropdownOpen(true);
        }
        return;
      }

      if (event.altKey && event.key === "ArrowLeft") {
        event.preventDefault();
        handleGoBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  /* =========================================================
     CART COUNT & INSTANT CROSS-COMPONENT SYNC
  ========================================================= */

  useEffect(() => {
    if (user?.role !== "SS" && user?.role !== "DS") {
      return;
    }

    const syncCartState = () => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        if (Array.isArray(parsed)) {
          setCartCount(parsed.length);
          setSelectedProducts((prev) => {
            const prevJson = JSON.stringify(prev || []);
            const nextJson = JSON.stringify(parsed);
            return prevJson === nextJson ? prev : parsed;
          });
        } else {
          setCartCount(0);
        }
      } catch {
        setCartCount(0);
      }
    };

    syncCartState();
    window.addEventListener("storage", syncCartState);
    window.addEventListener(CART_SYNC_EVENT, syncCartState);
    const interval = setInterval(syncCartState, 1000);

    return () => {
      window.removeEventListener("storage", syncCartState);
      window.removeEventListener(CART_SYNC_EVENT, syncCartState);
      clearInterval(interval);
    };
  }, [user?.role, setSelectedProducts]);

  /* =========================================================
     CLOSE DROPDOWNS
  ========================================================= */

  useEffect(() => {
    const handler = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileDropdownOpen(false);
      }

      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* =========================================================
     ROLE NAVIGATION
  ========================================================= */

  const navItems = useMemo(() => {
    const items = [];

    if (user?.role === "ADMIN") {
      items.push(
        { label: "Dashboard", path: "/", icon: <FaHome /> },
        { label: "Products", path: "/products", icon: <FaBoxOpen /> },
        { label: "Price Management", path: "/price-management", icon: <Tags /> },
        { label: "Sale Name", path: "/sale-name", icon: <FaTag /> },
        { label: "Schemes", path: "/schemes", icon: <FaGift /> },
        { label: "Users", path: "/all-users/list", icon: <FaUsers /> },
        { label: "All Orders", path: "/all/orders-history", icon: <FaClipboardList /> },
        { label: "Dispatch", path: "/dispatch-entries", icon: <FaTruck /> },
        { label: "Not In Stock", path: "/not-in-stock-reports", icon: <FaChartLine /> },
        { label: "Track Orders", path: "/orders-tracking", icon: <FaRoute /> },
        { label: "Catalogue", path: "/product-images-pdf", icon: <FaBookOpen /> },



        { label: "FG Dispatch", path: "/fg-ims", icon: <FaHome />, end: true },
        { label: "Galary", path: "/documents/list", icon: <FaImage /> },
        { label: "Sampling", path: "/fg-ims/sampling", icon: <FaList /> },
        { label: "Dispatch", path: "/fg-ims/dispatch", icon: <FaTruck /> },
        { label: "In & Out", path: "/fg-ims/ledger", icon: <Boxes /> },
        { label: "History", path: "/fg-ims/dispatch-history", icon: <History /> }
      );
    }

    if (user?.role === "CRM") {
      items.push(
        { label: "Dashboard", path: "/", icon: <FaHome /> },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Users", path: "/all-users/list", icon: <FaUsers /> },
        { label: "ASM Management", path: "/asm-assignment", icon: <FaUserTie /> },
        { label: "New Orders", path: "/crm/orders", icon: <FaClipboardList /> },
        { label: "Remarks", path: "/remarks", icon: <FaCommentDots /> },
        { label: "History", path: "/all/orders-history", icon: <FaHistory /> },
        { label: "Track Orders", path: "/order-records", icon: <FaRoute /> },
        { label: "Not In Stock", path: "/not-in-stock-reports", icon: <FaChartLine /> },
        { label: "Catalogue", path: "/product-images-pdf", icon: <FaBookOpen /> },
        {
          label: "Spare Parts",
          path: "/category/Spare%20parts/subcategories",
          icon: <FaTools />,
        }
      );

      if (
        PRICE_MANAGEMENT_ALLOWED_USER_IDS.has(
          String(user?.user_id || "").trim().toUpperCase()
        )
      ) {
        items.push({
          label: "Price Management",
          path: "/price-management",
          icon: <Tags />,
        });
      }
    }

    if (user?.role === "ASM") {
      items.push(
        { label: "ASM Dashboard", path: "/asm", icon: <FaHome /> },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> }
      );
    }

    if (user?.role === "DS") {
      items.push(
        { label: "Dashboard", path: "/", icon: <FaHome /> },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> },
        { label: "Orders", path: "/ds/my-orders", icon: <FaClipboardList /> }
      );
    }

    if (user?.role === "SS") {
      items.push(
        { label: "Dashboard", path: "/", icon: <FaHome /> },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Orders", path: "/ss/history", icon: <FaClipboardList /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> }
      );
    }

    if (user?.role === "HR") {
      items.push(
        { label: "Dashboard", path: "/home", icon: <FaHome /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Orders", path: "/remarks", icon: <FaClipboardList /> }
      );
    }

    if (["AC", "PUR", "REJ"].includes(user?.role)) {
      items.push(
        { label: "Dashboard", path: "/documents", icon: <FaHome />, end: true },
        { label: "Galary", path: "/documents/list", icon: <FaImage /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> }
      );
    }

    if (user?.role === "RW") {
      items.push(
        { label: "Dashboard", path: "/home", icon: <FaHome />, end: true },
        { label: "Schemes", path: "/user-schemes", icon: <FaGift /> },
        { label: "Galary", path: "/documents/list", icon: <FaImage /> },
        { label: "Usage", path: "/product-usage", icon: <FaBox /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> }
      );
    }

    if (user?.role === "DIS") {
      items.push(
        { label: "Dashboard", path: "/fg-ims", icon: <FaHome />, end: true },
        { label: "Galary", path: "/documents/list", icon: <FaImage /> },
        { label: "Categories", path: "/all-categories", icon: <FaList /> },
        { label: "Dispatch", path: "/fg-ims/dispatch", icon: <FaTruck /> },
        { label: "In & Out", path: "/fg-ims/ledger", icon: <Boxes /> },
        { label: "History", path: "/fg-ims/dispatch-history", icon: <History /> }
      );
    }

    return items;
  }, [user?.role, user?.user_id]);

  const sidebarWidth = sidebarCollapsed
    ? SIDEBAR_COLLAPSED_WIDTH
    : SIDEBAR_EXPANDED_WIDTH;

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      if (!searchResultsLimited.length) return;
      event.preventDefault();
      setSearchDropdownOpen(true);
      setSearchHighlight((prev) =>
        Math.min(prev + 1, searchResultsLimited.length - 1)
      );
      return;
    }

    if (event.key === "ArrowUp") {
      if (!searchResultsLimited.length) return;
      event.preventDefault();
      setSearchDropdownOpen(true);
      setSearchHighlight((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      const target =
        searchResultsLimited[searchHighlight] || searchResultsLimited[0];
      if (searchDropdownOpen && target) {
        event.preventDefault();
        openSearchProduct(target);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setSearchTerm("");
      setSearchDropdownOpen(false);
      setSearchHighlight(0);
    }
  };

  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ===================================================== */}
      <aside
        className={`
          fixed left-0 top-0 bottom-0 z-[90]
          hidden md:flex flex-col overflow-visible
          border-r border-slate-300
          bg-[#0d1b2d] text-white
          ${
            sidebarReady
              ? "transition-[width] duration-150 ease-out will-change-[width]"
              : "transition-none"
          }
        `}
        style={{ width: `${sidebarWidth}px` }}
      >
        {/* Logo */}
        <div
          className={`
            relative flex h-[52px] shrink-0 items-center
            border-b border-white/10 bg-[#091321]
            ${sidebarCollapsed ? "justify-center" : "px-4"}
          `}
        >
          <img
            src={sidebarCollapsed ? collapsedLogo : expandedLogo}
            alt="MAKPOWER"
            onClick={() => navigate("/")}
            draggable="false"
            className={`
              cursor-pointer object-contain select-none
              ${sidebarCollapsed ? "h-auto w-[32px]" : "h-auto w-[120px]"}
            `}
          />
        </div>

        {/* Toggle */}
        <button
          type="button"
          onClick={handleSidebarToggle}
          disabled={isAlwaysCollapsedPage}
          aria-label={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={
            isAlwaysCollapsedPage
              ? "Sidebar is always collapsed on this page"
              : sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
          }
          className={`
            absolute -right-[12px] top-[50px] z-[150]
            flex h-[24px] w-[24px] items-center justify-center
            rounded-[4px] border border-slate-400
            bg-[#162942] text-slate-100 shadow-xs
            ${
              isAlwaysCollapsedPage
                ? "cursor-not-allowed opacity-40"
                : "cursor-pointer hover:border-white hover:bg-[#ea580c] hover:text-white"
            }
          `}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={12} strokeWidth={2.2} />
          ) : (
            <PanelLeftClose size={12} strokeWidth={2.2} />
          )}
        </button>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto px-2 py-2.5 scrollbar-thin">
          {!sidebarCollapsed && (
            <p className="mb-1.5 px-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Main Menu
            </p>
          )}

          <div className="space-y-0.5">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `
                    group relative flex items-center
                    rounded-[4px] text-[11px] font-semibold
                    transition-colors duration-100
                    ${
                      sidebarCollapsed
                        ? "justify-center px-1.5 py-2"
                        : "gap-2.5 px-2.5 py-1.5"
                    }
                    ${
                      isActive
                        ? "bg-[#ea580c] text-white"
                        : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                    }
                  `
                }
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[12.5px]">
                  {item.icon}
                </span>
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </aside>

      {/* =====================================================
          DESKTOP TOP HEADER (LIGHTWEIGHT & CRISP)
      ===================================================== */}
      <header
        className={`
          fixed right-0 top-0 z-[80]
          hidden h-[52px] items-center justify-between gap-2.5
          border-b border-slate-300
          bg-white px-3 md:flex
          ${
            sidebarReady
              ? "transition-[left] duration-150 ease-out will-change-[left]"
              : "transition-none"
          }
        `}
        style={{ left: `${sidebarWidth}px` }}
      >
        {/* Left: Back Button + Search */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={handleGoBack}
            title="Go back (Alt + ←)"
            aria-label="Go back"
            className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[4px] border border-slate-400 bg-slate-50/70 text-slate-700 transition hover:border-slate-400 hover:bg-slate-900 hover:text-white active:scale-95 cursor-pointer"
          >
            <ArrowLeft size={14} strokeWidth={2.2} />
          </button>

          <div
            ref={searchRef}
            className="relative min-w-0 flex-1 max-w-[520px]"
          >
            <div className="relative flex items-center">
              <Search
                size={13}
                className="pointer-events-none absolute left-2.5 text-slate-400"
              />

              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                maxLength={30}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchDropdownOpen(true);
                }}
                onFocus={() => {
                  if (searchTerm.trim()) {
                    setSearchDropdownOpen(true);
                  }
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search by product, category or sale name..."
                autoComplete="off"
                className="
                  h-[32px] w-full rounded-[4px]
                  border border-slate-400 bg-slate-50/60
                  pl-8 pr-16 text-[11.5px] font-medium text-slate-900
                  outline-none placeholder:text-slate-400
                  focus:border-[#1a73e8] focus:bg-white focus:ring-2 focus:ring-[#1a73e8]/15
                "
              />

              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSearchDropdownOpen(false);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-[3px] text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                >
                  <X size={12} />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2 rounded-[3px] border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">
                  Ctrl+K
                </span>
              )}
            </div>

            {/* Search Results Dropdown */}
            {searchDropdownOpen && searchTerm.trim() && (
              <div
                role="listbox"
                className="absolute left-0 right-0 top-[38px] z-[200] max-h-[380px] overflow-y-auto rounded-[4px] border border-slate-300 bg-white shadow-xl"
              >
                {isLoading ? (
                  <div className="p-3.5 text-center text-[11px] text-slate-500">
                    Loading products...
                  </div>
                ) : searchResultsLimited.length === 0 ? (
                  <div className="p-4 text-center">
                    <p className="text-[11.5px] font-bold text-slate-800">
                      No products found
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Try product name or sale name
                    </p>
                  </div>
                ) : (
                  searchResultsLimited.map((product, index) => {
                    const prodKey = keyOf(product);
                    const currentStock = getStockValue(product);
                    const outOfStock = currentStock <= (product.moq || 1);
                    const isHighlighted = index === searchHighlight;
                    const selectedItem = findSelectedItem(prodKey);

                    return (
                      <div
                        key={prodKey + product._displayName}
                        ref={(el) => {
                          searchItemRefs.current[index] = el;
                        }}
                        role="option"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setSearchHighlight(index)}
                        className={`flex items-center justify-between gap-2.5 border-b border-slate-100 px-3 py-2 last:border-0 ${
                          isHighlighted ? "bg-[#eff6ff]" : "hover:bg-slate-50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => openSearchProduct(product)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`truncate text-[11.5px] font-bold ${
                                isHighlighted
                                  ? "text-[#0b57d0]"
                                  : "text-slate-900"
                              }`}
                            >
                              {product._displayName}
                            </span>

                            <span
                              className={`shrink-0 rounded-[3px] px-1.5 py-0.5 text-[8.5px] font-bold ${
                                outOfStock
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {outOfStock ? "Out of Stock" : "In Stock"}
                            </span>

                            {hasScheme(prodKey) && (
                              <FaGift className="shrink-0 text-[10px] text-orange-500" />
                            )}
                          </div>

                          <p className="mt-0.5 truncate text-[9.5px] text-slate-500">
                            {product.product_name} · {product.sub_category}
                          </p>
                        </button>

                        {(user?.role === "SS" || user?.role === "DS") && (
                          <div className="shrink-0">
                            {isAdded(prodKey) ? (
                              product.quantity_type === "CARTOON" &&
                              user?.role !== "DS" ? (
                                <select
                                  value={cartoonSelection[prodKey] || 1}
                                  onChange={(e) => {
                                    updateCartoon(
                                      prodKey,
                                      parseInt(e.target.value, 10)
                                    );
                                    window.dispatchEvent(
                                      new Event(CART_SYNC_EVENT)
                                    );
                                  }}
                                  className="rounded-[3px] border border-slate-300 bg-white px-1.5 py-1 text-[9.5px] font-semibold outline-none"
                                >
                                  {Array.from(
                                    { length: 100 },
                                    (_, i) => i + 1
                                  ).map((n) => (
                                    <option key={n} value={n}>
                                      {n} CTN
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="number"
                                  min="1"
                                  value={selectedItem?.quantity ?? ""}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    if (v === "") {
                                      updateQuantity(prodKey, "");
                                      window.dispatchEvent(
                                        new Event(CART_SYNC_EVENT)
                                      );
                                      return;
                                    }
                                    const parsed = parseInt(v, 10);
                                    if (!isNaN(parsed)) {
                                      updateQuantity(prodKey, parsed);
                                      window.dispatchEvent(
                                        new Event(CART_SYNC_EVENT)
                                      );
                                    }
                                  }}
                                  className="w-16 rounded-[3px] border border-slate-300 px-1.5 py-1 text-[10px] font-semibold outline-none"
                                />
                              )
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddProduct(product);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              >
                                <FaPlus size={10} />
                              </button>
                            )}
                          </div>
                        )}

                        {canViewActualStock && (
                          <span className="inline-flex items-center rounded-[3px] border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-blue-700 whitespace-nowrap">
                            {Number(currentStock).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          {/* Refresh */}
          <button
            type="button"
            onClick={() => refetchProducts()}
            disabled={isProductsFetching}
            title="Refresh Products"
            aria-label="Refresh Products"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-[4px] border border-slate-400 bg-white text-slate-700 transition hover:text-white hover:bg-black cursor-pointer"
          >
            <RefreshCw
              size={14}
              strokeWidth={2}
              className={isProductsFetching ? "animate-spin" : ""}
            />
          </button>

          {/* Cart */}
          {(user?.role === "SS" || user?.role === "DS") && (
            <NavLink
              to="/cart"
              title="Cart"
              className="relative flex h-[32px] w-[32px] items-center justify-center rounded-[4px] border border-slate-400 bg-white  hover:text-white hover:bg-blue-500"
            >
              <ShoppingCart size={14} strokeWidth={2} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ea580c] px-1 text-[8.5px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </NavLink>
          )}

          {/* Notification */}
          {(user?.role === "ADMIN" ||
            user?.role === "CRM" ||
            user?.role === "HR") && <InactiveStockNotification />}

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileDropdownOpen((c) => !c)}
              className="flex h-[32px] items-center gap-2 rounded-[4px] border border-slate-300 bg-white px-2 text-left transition hover:bg-slate-50 cursor-pointer"
            >
              <span className="flex h-[22px] w-[22px] items-center justify-center rounded-[3px] bg-[#0d1b2d] text-white">
                <User size={12} strokeWidth={2.2} />
              </span>

              <div className="hidden leading-tight lg:block">
                <p className="max-w-[120px] truncate text-[10.5px] font-bold text-slate-900">
                  {user?.name}
                </p>
                <p className="text-[8.5px] font-semibold uppercase text-slate-500">
                  {user?.role}
                </p>
              </div>
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 top-[38px] z-[200] w-52 overflow-hidden rounded-[4px] border border-slate-300 bg-white shadow-xl">
                <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-[11px] font-bold text-slate-900">
                    {user?.name}
                  </p>
                  <p className="text-[9px] font-semibold uppercase text-slate-500">
                    {user?.role} · ID: {user?.user_id}
                  </p>
                </div>

                {user?.role === "ADMIN" && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate("/setting");
                      setProfileDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Settings size={13} />
                    Settings
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut size={13} />
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </header>
    </>
  );
}