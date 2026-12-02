// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import BackButton from "../../Layout/BackButton";

// import {
//   FaCalendarAlt,
//   FaHeadphonesAlt,
//   FaMobileAlt,
//   FaSyncAlt,
// } from "react-icons/fa";
// import { useCRMOrders } from "../../hooks/useCRMOrders";
// import CRMOrderListFilterMenu from "../../components/CRMOrderListFilterMenu";
// import { IoChevronBack } from "react-icons/io5";
// import SimpleOrderCreateModal from "../../components/orderSheet/SimpleOrderCreatePage";


// export default function CRMOrderListPage() {
//   const navigate = useNavigate();
//   const STORAGE_KEY = "crm_order_filter_status";
//   const [showModal, setShowModal] = useState(false);


// const [filterStatus, setFilterStatus] = useState(() => {
//   return localStorage.getItem(STORAGE_KEY) || "PENDING";
// });

//   const {
//   data: orders = [],
//   isLoading,
//   isFetching,
//   refetch,
// } = useCRMOrders(filterStatus);


//   const [searchTerm, setSearchTerm] = useState("");

//   if (isLoading)
//     return (
//       <div className="flex justify-center items-center h-40 text-gray-500">
//         Loading orders...
//       </div>
//     );

//   // ✅ Badge logic
//   const getOrderBadge = (note) => {
//     const n = (note || "").toLowerCase();

//     if (n.includes("battery"))
//       return { label: "Battery", class: "bg-yellow-100 text-yellow-700" };

//     if (n.includes("non") || n.includes("accessor"))
//       return { label: "Accessories", class: "text-purple-700", icon: <FaHeadphonesAlt className="text-purple-600" />, };

//     if (n.includes("tempered"))
//       return { label: "Tempered", class: "text-blue-700", icon: <FaMobileAlt className="text-blue-600" />, };

//     return { label: "General", class: "bg-gray-100 text-gray-700" };
//   };


//   // ✅ Search filter
//   const filteredOrders = orders.filter((order) => {
//     const term = searchTerm.toLowerCase();
//     return (
//       order.order_id.toLowerCase().includes(term) ||
//       order.ss_party_name.toLowerCase().includes(term)
//     );
//   });

//   // ✅ GROUPING LOGIC — Today / Yesterday / Older
//   const today = [];
//   const yesterday = [];
//   const older = [];

//   filteredOrders.forEach((order) => {
//     const orderDate = new Date(order.created_at);
//     const now = new Date();

//     const isToday =
//       orderDate.getDate() === now.getDate() &&
//       orderDate.getMonth() === now.getMonth() &&
//       orderDate.getFullYear() === now.getFullYear();

//     const yesterdayDate = new Date();
//     yesterdayDate.setDate(now.getDate() - 1);

//     const isYesterday =
//       orderDate.getDate() === yesterdayDate.getDate() &&
//       orderDate.getMonth() === yesterdayDate.getMonth() &&
//       orderDate.getFullYear() === yesterdayDate.getFullYear();

//     if (isToday) today.push(order);
//     else if (isYesterday) yesterday.push(order);
//     else older.push(order);
//   });

//   // ✅ Section Label Component
//   const SectionLabel = ({ title }) => (
//     <p className="text-xs font-semibold text-gray-500 ml-1 mt-3 mb-1 ">
//       {title}
//     </p>
//   );

//   // ✅ Render Order Card (Reusable)
//   const renderOrderCard = (order) => {
//     const badge = getOrderBadge(order.note);

//     return (
//       <div
//         key={order.id}
//         onClick={() =>
//           navigate(`/crm/orders/${order.id}`, { state: { order } })
//         }
//         className="relative bg-white p-4 rounded-2xl shadow-sm border border-gray-100 
//           hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer"
//       >
//         {/* Top Section */}
//         <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
//           {/* Order ID + Badge */}
//           <div className="flex items-center gap-3">
//             <h2 className="text-base font-semibold"> {order.order_id} </h2>
//           </div>
//           <span
//             className={`flex items-center gap-1 text-xs font-semibold ${badge.class}`}
//           >
//             {badge.icon}
//             {badge.label}
//           </span>
          
//         </div>

//         {/* Party Name */}
//         <span className="text-xs">{order.ss_party_name}</span>

//         {/* ✅ Bottom Right Time */}
//         <div className="absolute bottom-2 right-3 flex items-center gap-1 text-gray-700 opacity-70 text-[10px]">
//           <FaCalendarAlt className="text-gray-400 text-[10px]" />
//           {new Date(order.created_at).toLocaleString("en-IN", {
//             hour: "2-digit",
//             minute: "2-digit",
//             second: "2-digit",
//             day: "2-digit",
//             month: "2-digit",
//             year: "numeric",
//             hour12: true,
//           })}
//         </div>
//       </div>
//     );
//   };

//   // ✅ FINAL RENDER
//   return (
//     <div className="px-3  pb-24">
     
//   {/* Updating indicator */}
//   {isFetching && (
//     <p className="text-center text-[13px] text-gray-500 mt-1 animate-pulse">
//       Updating orders...
//     </p>
//   )}

//   {/* ===== HEADER ===== */}
//   <div
//     className="
//       fixed sm:static top-0 left-0 right-0 z-50
//       bg-blue-100
//       border-b sm:border
//       shadow-sm sm:shadow
//       px-3 py-2
//       rounded-none sm:rounded
//     "
//   >
//     <div className="flex items-center gap-2">
//        <div className="hidden md:block shrink-0">
//     <BackButton />
//   </div>


//       {/* Search box */}
//       <div
//         className="
//           flex items-center
//           flex-1
//           bg-white
//           rounded
//           px-3 py-2
//           focus-within:ring-0 
//         "
//       >
//         <input
//           type="text"
//           placeholder="Search Order / Party"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           className="
//             w-full
//             bg-transparent
//             text-xs sm:text-sm
//             outline-none
//             placeholder-gray-400
//           "
//         />
//       </div>

//       <button
//   onClick={() => setShowModal(true)}
//   className="shrink-0 px-3 py-1 rounded border bg-white text-blue-700 hover:bg-gray-100 cursor-pointer"
// >
//   Create Order
// </button>


//       {/* Filter */}
//       <div className="shrink-0">
//         <CRMOrderListFilterMenu
//           filterStatus={filterStatus}
//           setFilterStatus={setFilterStatus}
//         />
//       </div>

//       {/* Refresh */}
//       <button
//         onClick={() => refetch()}
//         disabled={isFetching}
//         className="
//           shrink-0
//           p-2
//           rounded
//           border
//           bg-white
//           text-blue-500 cursor-pointer
//           hover:bg-gray-100
//           transition
//           disabled:opacity-50
//         "
//       >
//         <FaSyncAlt
//           className={`text-sm ${isFetching ? "animate-spin" : ""}`}
//         />
//       </button>

//     </div>
//   </div>

// <SimpleOrderCreateModal
//   showModal={showModal}
//   setShowModal={setShowModal}
// />

//       <div className="space-y-4 pt-[60px] sm:pt-5">
//         {filteredOrders.length === 0 ? (
//           <p className="text-gray-500 text-center text-sm">
//             No matching orders found.
//           </p>
//         ) : (
//           <>
//             {today.length > 0 && <SectionLabel title="Today" />}
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//               {today.map((order) => renderOrderCard(order))}
//             </div>

//             {yesterday.length > 0 && <SectionLabel title="Yesterday" />}
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//               {yesterday.map((order) => renderOrderCard(order))}
//             </div>

//             {older.length > 0 && <SectionLabel title="Older Orders" />}
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//               {older.map((order) => renderOrderCard(order))}
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }


import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";

import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import {
  FaSearch,
  FaPlus,
  FaSyncAlt,
  FaCalendarAlt,
  FaHeadphonesAlt,
  FaMobileAlt,
  FaBatteryFull,
  FaBoxOpen,
  FaTimes,
  FaCheck,
  FaChevronDown,
  FaChevronRight,
  FaShoppingBag,
  FaKeyboard,
} from "react-icons/fa";

import MobilePageHeader from "../../components/MobilePageHeader";

import { useCRMOrders } from "../../hooks/useCRMOrders";
import { useAuth } from "../../context/AuthContext";
import { useCachedSSUsers } from "../../auth/useSS";
import { useCreateSimpleOrder } from "../../hooks/CRM/useCreateSimpleOrder";

/* =========================================================
   CONSTANTS
========================================================= */

const STORAGE_KEY = "crm_order_filter_status";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending", icon: "⏳" },
  { value: "HOLD", label: "Hold", icon: "⏸️" },
  { value: "REJECTED", label: "Rejected", icon: "❌" },
];

const getStoredStatus = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || "PENDING";
  } catch {
    return "PENDING";
  }
};

/* =========================================================
   HELPERS
========================================================= */

const getOrderBadge = (note) => {
  const value = String(note || "").toLowerCase();

  if (value.includes("battery")) {
    return {
      label: "Battery",
      icon: <FaBatteryFull />,
      className: "border-amber-200 bg-amber-50 text-amber-800",
    };
  }

  if (value.includes("non") || value.includes("accessor")) {
    return {
      label: "Accessories",
      icon: <FaHeadphonesAlt />,
      className: "border-purple-200 bg-purple-50 text-purple-800",
    };
  }

  if (value.includes("tempered")) {
    return {
      label: "Tempered",
      icon: <FaMobileAlt />,
      className: "border-blue-200 bg-blue-50 text-blue-800",
    };
  }

  return {
    label: "General",
    icon: <FaBoxOpen />,
    className: "border-slate-200 bg-slate-100 text-slate-700",
  };
};

const getDateKey = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return [
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ].join("-");
};

const formatOrderDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour12: true,
  });
};

const getInitial = (name) => {
  return String(name || "?").trim().charAt(0).toUpperCase() || "?";
};

/* =========================================================
   SECTION LABEL
========================================================= */

function SectionLabel({ title, count }) {
  return (
    <div className="mb-2 flex items-center justify-between px-0.5">
      <div className="flex items-center gap-2">
        <span className="h-4 w-[3px] rounded-full bg-blue-700" />

        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
          {title}
        </h3>
      </div>

      <span className="min-w-7 rounded-md border border-slate-200 bg-white px-2 py-1 text-center text-[10px] font-semibold text-slate-600">
        {count}
      </span>
    </div>
  );
}

/* =========================================================
   ORDER CARD
========================================================= */

function OrderCard({ order, onClick }) {
  const badge = getOrderBadge(order.note);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className="
        group min-w-0 cursor-pointer
        rounded-lg border border-slate-200
        bg-white p-3
        shadow-[0_1px_3px_rgba(15,23,42,0.06)]
        transition-all duration-150
        hover:border-blue-400 hover:shadow-sm
        focus:outline-none focus:ring-2 focus:ring-blue-300
        active:scale-[0.995]
        sm:p-3.5
      "
    >
      {/* ORDER ID + CATEGORY */}

      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-md border border-amber-300
            bg-amber-400 text-slate-950
          ">
            <FaShoppingBag size={13} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[12px] font-bold tracking-wide text-slate-900 sm:text-[13px]">
              {order.order_id || "Order"}
            </p>

            <p className="mt-0.5 text-[9px] text-slate-500">
              Order ID
            </p>
          </div>
        </div>

        <span
          className={`
            inline-flex shrink-0 items-center gap-1
            rounded-md border px-2 py-1
            text-[9px] font-semibold
            ${badge.className}
          `}
        >
          {badge.icon}
          {badge.label}
        </span>
      </div>

      {/* DIVIDER */}

      <div className="my-2.5 border-t border-slate-100" />

      {/* PARTY DETAILS */}

      <div className="flex min-w-0 items-center gap-2.5">
        <div className="
          flex h-8 w-8 shrink-0 items-center justify-center
          rounded-full border border-slate-200
          bg-slate-50 text-[11px] font-bold text-slate-700
        ">
          {getInitial(order.ss_party_name)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="break-words text-[11px] font-semibold leading-4 text-slate-800 sm:text-xs">
            {order.ss_party_name || "Unknown Party"}
          </p>

          <p className="mt-0.5 text-[9px] text-slate-500">
            Super Stockist
          </p>
        </div>

        <FaChevronRight className="
          shrink-0 text-[10px] text-slate-400
          transition-transform
          group-hover:translate-x-0.5 group-hover:text-blue-700
        " />
      </div>

      {/* DATE */}

      <div className="
        mt-2.5 flex min-w-0 items-center justify-between
        border-t border-slate-100 pt-2
      ">
        <span className="flex min-w-0 items-center gap-1.5 text-[9px] text-slate-500 sm:text-[10px]">
          <FaCalendarAlt className="shrink-0 text-slate-400" />

          <span className="truncate">
            {formatOrderDate(order.created_at)}
          </span>
        </span>

        <span className="
          ml-2 shrink-0 text-[9px] font-semibold
          text-blue-700 opacity-0 transition-opacity
          group-hover:opacity-100
        ">
          View
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function OrderSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-lg border border-slate-200 bg-white p-3.5"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-slate-200" />

            <div className="flex-1">
              <div className="h-3 w-28 rounded bg-slate-200" />
              <div className="mt-2 h-2 w-16 rounded bg-slate-200" />
            </div>
          </div>

          <div className="mt-4 h-3 w-40 rounded bg-slate-200" />
          <div className="mt-3 h-3 w-full rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyOrders({ searchTerm }) {
  return (
    <div className="
      flex min-h-[220px] flex-col items-center justify-center
      rounded-lg border border-dashed border-slate-300
      bg-white px-4 text-center
    ">
      <div className="
        flex h-12 w-12 items-center justify-center
        rounded-xl border border-slate-200
        bg-slate-50 text-slate-400
      ">
        <FaBoxOpen size={20} />
      </div>

      <p className="mt-3 text-sm font-bold text-slate-800">
        No orders found
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {searchTerm
          ? "Try another Order ID or Party Name."
          : "No orders available for this filter."}
      </p>
    </div>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function CRMOrderListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { user } = useAuth();

  /* ------------------ PAGE STATES ------------------ */

  const [filterStatus, setFilterStatus] = useState(getStoredStatus);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  /* ------------------ CREATE ORDER STATES ------------------ */

  const [partySearch, setPartySearch] = useState("");
  const [selectedSS, setSelectedSS] = useState(null);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [creating, setCreating] = useState(false);

  const partyInputRef = useRef(null);

  /* ------------------ API HOOKS ------------------ */

  const {
    data: orders = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useCRMOrders(filterStatus);

  const { data: ssUsers = [] } = useCachedSSUsers();

  const createOrder = useCreateSimpleOrder();

  /* =======================================================
     SAVE STATUS FILTER
  ======================================================= */

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, filterStatus);
    } catch {
      // Ignore localStorage errors.
    }
  }, [filterStatus]);

  /* =======================================================
     FILTER ORDERS
  ======================================================= */

  const filteredOrders = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const term = searchTerm.trim().toLowerCase();

    if (!term) return list;

    return list.filter((order) => {
      const orderId = String(order?.order_id || "").toLowerCase();
      const partyName = String(order?.ss_party_name || "").toLowerCase();

      return orderId.includes(term) || partyName.includes(term);
    });
  }, [orders, searchTerm]);

  /* =======================================================
     GROUP ORDERS BY DATE
  ======================================================= */

  const groupedOrders = useMemo(() => {
    const now = new Date();

    const todayKey = getDateKey(now);

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayKey = getDateKey(yesterday);

    const groups = {
      today: [],
      yesterday: [],
      older: [],
    };

    filteredOrders.forEach((order) => {
      const orderDateKey = getDateKey(order?.created_at);

      if (orderDateKey === todayKey) {
        groups.today.push(order);
      } else if (orderDateKey === yesterdayKey) {
        groups.yesterday.push(order);
      } else {
        groups.older.push(order);
      }
    });

    return groups;
  }, [filteredOrders]);

  /* =======================================================
     PARTY SEARCH
  ======================================================= */

  const filteredUsers = useMemo(() => {
    const term = partySearch.trim().toLowerCase();

    if (!term || selectedSS) return [];

    const users = Array.isArray(ssUsers) ? ssUsers : [];

    return users
      .filter((ss) =>
        String(ss?.party_name || "").toLowerCase().includes(term)
      )
      .slice(0, 50);
  }, [partySearch, ssUsers, selectedSS]);

  const showSuggestions = filteredUsers.length > 0 && !selectedSS;

  useEffect(() => {
    setHighlightIndex(0);
  }, [partySearch]);

  /* =======================================================
     OPEN / CLOSE CREATE MODAL
  ======================================================= */

  const openCreateForm = useCallback(() => {
    setShowCreateForm(true);

    setTimeout(() => {
      partyInputRef.current?.focus();
    }, 100);
  }, []);

  const closeCreateForm = useCallback(() => {
    if (creating) return;

    setShowCreateForm(false);
  }, [creating]);

  /* =======================================================
     MODAL ESCAPE
  ======================================================= */

  useEffect(() => {
    if (!showCreateForm) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeCreateForm();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showCreateForm, closeCreateForm]);

  /* =======================================================
     SELECT PARTY
  ======================================================= */

  const handleSelectSS = useCallback((ss) => {
    if (!ss) return;

    setSelectedSS(ss);
    setPartySearch(String(ss.party_name || ""));
    setHighlightIndex(0);
  }, []);

  const handlePartyChange = (event) => {
    setSelectedSS(null);
    setPartySearch(event.target.value);
  };

  /* =======================================================
     PARTY KEYBOARD NAVIGATION
  ======================================================= */

  const handlePartyKeyDown = (event) => {
    if (!showSuggestions) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightIndex((previous) =>
        Math.min(previous + 1, filteredUsers.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightIndex((previous) =>
        Math.max(previous - 1, 0)
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const selected = filteredUsers[highlightIndex];

      if (selected) handleSelectSS(selected);
    }
  };

  /* =======================================================
     CREATE ORDER API
  ======================================================= */

  const handleCreateOrder = () => {
    if (!selectedSS) {
      alert("Party select kare");
      partyInputRef.current?.focus();
      return;
    }

    if (!user?.id) {
      alert("User information not available");
      return;
    }

    if (creating) return;

    setCreating(true);

    createOrder.mutate(
      {
        ss_id: selectedSS.id,
        crm_id: user.id,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["crmOrders"],
            exact: false,
          });

          setSelectedSS(null);
          setPartySearch("");
          setShowCreateForm(false);
          setCreating(false);
        },

        onError: () => {
          alert("Order create failed");
          setCreating(false);
        },
      }
    );
  };

  /* =======================================================
     ORDER NAVIGATION
  ======================================================= */

  const openOrder = useCallback(
    (order) => {
      navigate(`/crm/orders/${order.id}`, {
        state: { order },
      });
    },
    [navigate]
  );

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  /* =======================================================
     GROUP RENDER
  ======================================================= */

  const renderGroup = (title, groupOrders) => {
    if (!groupOrders.length) return null;

    return (
      <section>
        <SectionLabel
          title={title}
          count={groupOrders.length}
        />

        <div className="
          grid grid-cols-1 gap-2.5
          sm:grid-cols-2 sm:gap-3
          xl:grid-cols-3
        ">
          {groupOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onClick={() => openOrder(order)}
            />
          ))}
        </div>
      </section>
    );
  };

  /* =======================================================
     CURRENT FILTER
  ======================================================= */

  const currentStatus =
    STATUS_OPTIONS.find((item) => item.value === filterStatus) ||
    STATUS_OPTIONS[0];

  /* =======================================================
     FINAL UI
  ======================================================= */

  return (
    <div className="
      min-h-screen min-w-0
      bg-slate-100
      px-3 pb-24
      sm:px-4
    ">

      {/* MOBILE HEADER */}

      <MobilePageHeader title="Available Schemes" />

      {/* ===================================================
          TOOLBAR
      =================================================== */}

      <div className="
        relative z-20
        -mx-3 mb-4
        border-b border-slate-200
        bg-white
        px-3 pb-3 pt-[70px]
        sm:mx-0 sm:rounded-lg sm:border
        sm:px-3 sm:py-3
        sm:shadow-sm
      ">

        <div className="
          flex flex-col gap-2
          lg:flex-row lg:items-center
        ">

          {/* DESKTOP SEARCH */}

          <div className="
            hidden min-w-0 flex-1 items-center gap-2
            rounded-md border border-slate-300
            bg-slate-50 px-3
            transition-colors
            focus-within:border-blue-500
            focus-within:bg-white
            sm:flex
          ">
            <FaSearch className="shrink-0 text-xs text-slate-400" />

            <input
              type="text"
              placeholder="Search Order ID / Party Name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="
                h-9 min-w-0 flex-1
                bg-transparent text-xs text-slate-800
                outline-none placeholder:text-slate-400
              "
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                title="Clear search"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
              >
                <FaTimes size={11} />
              </button>
            )}
          </div>

          {/* ACTION BUTTONS */}

          <div className="
            grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_40px]
            items-center gap-2
            sm:flex sm:shrink-0
          ">

            {/* CREATE ORDER */}

            <button
              type="button"
              onClick={openCreateForm}
              className="
                inline-flex h-10 min-w-0 items-center
                justify-center gap-1.5
                rounded-md border border-blue-700
                bg-blue-700 px-2.5
                text-[11px] font-semibold text-white
                shadow-sm transition-colors
                hover:bg-blue-800
                active:bg-blue-900
                sm:px-3 sm:text-xs
              "
            >
              <FaPlus size={10} />
              <span className="truncate">Create Order</span>
            </button>

            {/* STATUS FILTER */}

            <div className="relative min-w-0">
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                aria-label="Filter orders by status"
                className="
                  h-10 w-full cursor-pointer appearance-none
                  rounded-md border border-slate-300
                  bg-white py-2 pl-2.5 pr-7
                  text-[11px] font-semibold text-slate-700
                  outline-none transition-colors
                  hover:border-slate-500
                  focus:border-blue-500
                  sm:w-[135px] sm:text-xs
                "
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.icon} {option.label}
                  </option>
                ))}
              </select>

              <FaChevronDown className="
                pointer-events-none absolute right-2.5
                top-1/2 -translate-y-1/2
                text-[9px] text-slate-400
              " />
            </div>

            {/* REFRESH */}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              aria-label="Refresh orders"
              title="Refresh orders"
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-md border border-slate-300
                bg-white text-slate-600
                transition-colors
                hover:border-blue-500 hover:bg-blue-50
                hover:text-blue-700
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              <FaSyncAlt
                className={`text-xs ${isFetching ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* TOOLBAR FOOTER */}

        <div className="
          mt-2.5 flex items-center justify-between
          border-t border-slate-100 pt-2
          px-0.5
        ">
          <div className="flex items-center gap-2">
            <span className="
              rounded-md border border-slate-200
              bg-slate-50 px-2 py-1
              text-[10px] font-semibold text-slate-700
            ">
              {filteredOrders.length} Orders
            </span>

            <span className="text-[10px] text-slate-400">
              Status:
            </span>

            <span className="text-[10px] font-semibold text-slate-700">
              {currentStatus.label}
            </span>
          </div>

          {isFetching && (
            <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-700">
              <FaSyncAlt className="animate-spin" size={9} />
              Updating...
            </span>
          )}
        </div>
      </div>

      {/* ===================================================
          CREATE ORDER MODAL
      =================================================== */}

      {showCreateForm && (
        <div
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-slate-950/55
            p-3 sm:p-5
          "
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !creating
            ) {
              closeCreateForm();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-order-title"
            className="
              w-full max-w-md
              overflow-visible
              rounded-lg border border-slate-400
              bg-white shadow-2xl
            "
          >

            {/* MODAL HEADER */}

            <div className="
              flex items-center justify-between
              border-b border-slate-200
              bg-slate-50 px-4 py-3
            ">
              <div className="flex items-center gap-3">
                <div className="
                  flex h-9 w-9 items-center justify-center
                  rounded-md border border-blue-200
                  bg-blue-50 text-blue-700
                ">
                  <FaPlus size={13} />
                </div>

                <div>
                  <h2
                    id="create-order-title"
                    className="text-sm font-bold text-slate-900"
                  >
                    Create Empty Order
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Select a party to create a new order
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCreateForm}
                disabled={creating}
                aria-label="Close modal"
                className="
                  flex h-8 w-8 items-center justify-center
                  rounded-md border border-slate-200
                  bg-white text-slate-500
                  transition-colors
                  hover:border-red-300 hover:bg-red-50
                  hover:text-red-600
                  disabled:opacity-40
                "
              >
                <FaTimes size={12} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="p-4">

              <label className="mb-2 block text-xs font-semibold text-slate-800">
                Select Super Stockist
              </label>

              {/* PARTY SEARCH */}

              <div className="relative">
                <div
                  className={`
                    flex h-10 items-center gap-2
                    rounded-md border px-3
                    transition-colors
                    ${
                      selectedSS
                        ? "border-green-500 bg-green-50"
                        : "border-slate-300 bg-white focus-within:border-blue-500"
                    }
                  `}
                >
                  {selectedSS ? (
                    <FaCheck className="shrink-0 text-xs text-green-700" />
                  ) : (
                    <FaSearch className="shrink-0 text-xs text-slate-400" />
                  )}

                  <input
                    ref={partyInputRef}
                    type="text"
                    value={partySearch}
                    placeholder="Search Party Name..."
                    onChange={handlePartyChange}
                    onKeyDown={handlePartyKeyDown}
                    disabled={creating}
                    autoComplete="off"
                    className="
                      min-w-0 flex-1
                      bg-transparent text-xs text-slate-800
                      outline-none placeholder:text-slate-400
                    "
                  />

                  {partySearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setPartySearch("");
                        setSelectedSS(null);
                        partyInputRef.current?.focus();
                      }}
                      disabled={creating}
                      aria-label="Clear party search"
                      className="text-slate-400 hover:text-red-600"
                    >
                      <FaTimes size={11} />
                    </button>
                  )}
                </div>

                {/* PARTY SUGGESTIONS */}

                {showSuggestions && (
                  <div className="
                    absolute left-0 right-0 top-full z-50 mt-1
                    max-h-52 overflow-y-auto
                    rounded-md border border-slate-400
                    bg-white shadow-xl
                  ">
                    <div className="
                      sticky top-0 border-b border-slate-200
                      bg-slate-50 px-3 py-2
                    ">
                      <p className="text-[10px] font-semibold text-slate-500">
                        {filteredUsers.length} matching parties
                      </p>
                    </div>

                    {filteredUsers.map((ss, index) => (
                      <button
                        key={ss.id}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSelectSS(ss)}
                        className={`
                          flex w-full items-center gap-2.5
                          border-b border-slate-100
                          px-3 py-2.5 text-left
                          last:border-b-0
                          ${
                            highlightIndex === index
                              ? "bg-blue-50"
                              : "bg-white hover:bg-slate-50"
                          }
                        `}
                      >
                        <span className="
                          flex h-7 w-7 shrink-0 items-center justify-center
                          rounded-full border border-slate-200
                          bg-slate-50 text-[10px] font-bold text-slate-700
                        ">
                          {getInitial(ss.party_name)}
                        </span>

                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-800">
                          {ss.party_name || "Unnamed Party"}
                        </span>

                        {highlightIndex === index && (
                          <FaCheck className="shrink-0 text-[10px] text-blue-700" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* NO PARTY FOUND */}

                {partySearch.trim() &&
                  !selectedSS &&
                  filteredUsers.length === 0 && (
                    <div className="
                      absolute left-0 right-0 top-full z-40 mt-1
                      rounded-md border border-slate-200
                      bg-white px-3 py-3 shadow-lg
                    ">
                      <p className="text-center text-xs text-slate-500">
                        No matching party found
                      </p>
                    </div>
                  )}
              </div>

              {/* SELECTED PARTY */}

              {selectedSS && (
                <div className="
                  mt-3 flex items-center gap-2
                  rounded-md border border-green-300
                  bg-green-50 p-3
                ">
                  <FaCheck className="shrink-0 text-xs text-green-700" />

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-green-700">
                      Selected Party
                    </p>

                    <p className="mt-0.5 truncate text-xs font-bold text-green-900">
                      {selectedSS.party_name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSS(null);
                      setPartySearch("");
                      partyInputRef.current?.focus();
                    }}
                    disabled={creating}
                    className="
                      rounded-md border border-green-300
                      bg-white p-1.5 text-green-700
                      hover:bg-green-100
                    "
                    title="Change party"
                  >
                    <FaTimes size={10} />
                  </button>
                </div>
              )}

              {/* KEYBOARD HINT */}

              {!selectedSS && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
                  <FaKeyboard size={11} />
                  Use ↑ ↓ keys and Enter to select a party
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}

            <div className="
              flex items-center justify-between gap-2
              border-t border-slate-200
              bg-slate-50 px-4 py-3
            ">
              <p className="text-[10px] text-slate-500">
                {selectedSS
                  ? "Party selected"
                  : "Party selection required"}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeCreateForm}
                  disabled={creating}
                  className="
                    h-9 rounded-md border border-slate-300
                    bg-white px-3 text-xs font-semibold
                    text-slate-700 transition-colors
                    hover:bg-slate-100
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleCreateOrder}
                  disabled={creating}
                  className="
                    inline-flex h-9 items-center
                    justify-center gap-1.5
                    rounded-md border border-green-700
                    bg-green-700 px-4
                    text-xs font-semibold text-white
                    transition-colors
                    hover:bg-green-800
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {creating ? (
                    <>
                      <FaSyncAlt className="animate-spin" size={10} />
                      Creating...
                    </>
                  ) : (
                    <>
                      <FaCheck size={10} />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================
          ORDERS LIST
      =================================================== */}

      <main className="space-y-4">

        {isLoading ? (
          <OrderSkeleton />
        ) : isError ? (
          <div className="
            rounded-lg border border-red-200
            bg-white px-4 py-8 text-center
          ">
            <p className="text-sm font-bold text-red-700">
              Unable to load orders
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Please try refreshing the orders.
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="
                mt-3 rounded-md border border-blue-700
                bg-blue-700 px-4 py-2
                text-xs font-semibold text-white
                hover:bg-blue-800
              "
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyOrders searchTerm={searchTerm} />
        ) : (
          <>
            {renderGroup("Today", groupedOrders.today)}

            {renderGroup("Yesterday", groupedOrders.yesterday)}

            {renderGroup("Older Orders", groupedOrders.older)}
          </>
        )}
      </main>
    </div>
  );
}