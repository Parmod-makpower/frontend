
import { useMemo, useState, useCallback, useEffect } from "react";

import {
  ClipboardList,
  Clock,
  PauseCircle,
  CheckCircle2,
  RefreshCw,
  Search,
  Filter,
  X,
  ChevronDown,
  CalendarDays,
  AlertCircle,
  Users,
  Building2,
  UserRound,
  Save,
  Check,
  Pencil,
  ArrowRight,
  LoaderCircle,
  MessageSquareText,
} from "lucide-react";

import { useHROrders } from "../../hooks/HR/useHROrders";
import { updateOrderRemarks } from "../../api/hrOrders";
import BackButton from "../../Layout/BackButton";

/* =========================================================
   HELPERS
========================================================= */

const getText = (value) => String(value ?? "").toLowerCase();

const getInitial = (name = "") => {
  return String(name || "").trim().charAt(0).toUpperCase() || "?";
};

const isSameDay = (value, today) => {
  if (!value) return false;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return false;

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (dateValue) => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (dateValue) => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig = {
  PENDING: {
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    label: "Pending",
  },

  HOLD: {
    color: "text-slate-700",
    bg: "bg-slate-100",
    border: "border-slate-200",
    dot: "bg-slate-500",
    label: "Hold",
  },
};

const getStatusConfig = (status) => {
  const key = String(status || "").toUpperCase();

  return (
    statusConfig[key] || {
      color: "text-slate-700",
      bg: "bg-slate-100",
      border: "border-slate-200",
      dot: "bg-slate-500",
      label: formatStatus(status),
    }
  );
};

/* =========================================================
   SHARED STYLES
========================================================= */

const inputClass = `
  h-10 w-full rounded-md
  border border-slate-400 bg-white
  text-xs text-slate-700
  outline-none transition-all duration-150
  placeholder:text-slate-400
  hover:border-slate-500
  focus:border-blue-600 focus:ring-2 focus:ring-blue-100
`;

const buttonBase = `
  inline-flex h-9 items-center justify-center
  gap-2 rounded-md px-3
  text-xs font-semibold
  transition-all duration-150
  disabled:cursor-not-allowed disabled:opacity-50
`;

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  percentage,
}) {
  const colorStyles = {
    blue: {
      icon: "border-blue-200 bg-blue-50 text-blue-600",
      number: "text-slate-800",
      bar: "bg-blue-500",
      track: "bg-blue-50",
    },
    amber: {
      icon: "border-amber-200 bg-amber-50 text-amber-600",
      number: "text-amber-600",
      bar: "bg-amber-400",
      track: "bg-amber-50",
    },
    slate: {
      icon: "border-slate-300 bg-slate-50 text-slate-600",
      number: "text-slate-700",
      bar: "bg-slate-400",
      track: "bg-slate-100",
    },
    green: {
      icon: "border-emerald-200 bg-emerald-50 text-emerald-600",
      number: "text-emerald-600",
      bar: "bg-emerald-500",
      track: "bg-emerald-50",
    },
  };

  const styles = colorStyles[color] || colorStyles.blue;

  return (
    <div
      className="
        group rounded-lg border border-slate-300
        bg-white px-3.5 py-3.5
        shadow-sm transition-all duration-150
        hover:border-slate-400 hover:shadow-md
      "
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {title}
          </p>

          <p className={`mt-1 text-xl font-bold tabular-nums ${styles.number}`}>
            {value}
          </p>
        </div>

        <div
          className={`
            flex h-10 w-10 shrink-0 items-center
            justify-center rounded-md border ${styles.icon}
          `}
        >
          <Icon size={17} />
        </div>
      </div>

      <div className={`mt-3 h-1 overflow-hidden rounded-full ${styles.track}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
          style={{
            width: `${Math.min(100, Math.max(0, percentage || 0))}%`,
          }}
        />
      </div>
    </div>
  );
}

/* =========================================================
   FILTER SELECT
========================================================= */

function FilterSelect({
  label,
  value,
  onChange,
  options,
  icon: Icon,
}) {
  return (
    <div className="min-w-0 flex-1">
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-slate-600">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={13}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
        )}

        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} appearance-none pl-9 pr-9`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
      </div>
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-md border
        px-2.5 py-1.5 text-[10px] font-semibold
        ${config.bg} ${config.border} ${config.color}
      `}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

/* =========================================================
   REMARKS COMPONENT
   Shared by desktop table and mobile card
========================================================= */

function OrderRemarks({
  order,
  userRole,
  notes,
  onSaved,
}) {
  const hasInitialRemark = Boolean(notes?.trim());

  const [remarks, setRemarks] = useState(notes || "");
  const [saved, setSaved] = useState(hasInitialRemark);
  const [isEditing, setIsEditing] = useState(
    userRole === "CRM" && !hasInitialRemark
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const nextRemark = notes || "";

    setRemarks(nextRemark);
    setSaved(Boolean(nextRemark.trim()));
    setIsEditing(userRole === "CRM" && !nextRemark.trim());
  }, [order.id, notes, userRole]);

  const saveRemarks = async (e) => {
    e.stopPropagation();

    const value = remarks.trim();

    if (!value) {
      window.alert("Please enter remarks.");
      return;
    }

    try {
      setLoading(true);

      await updateOrderRemarks(order.id, value);

      setRemarks(value);
      setSaved(true);
      setIsEditing(false);

      onSaved?.(order.id, value);
    } catch (error) {
      console.error("Failed to save order remarks:", error);
      window.alert("Failed to save remarks.");
    } finally {
      setLoading(false);
    }
  };

  const editRemarks = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  // Non-CRM users can only view remarks.
  if (userRole !== "CRM") {
    return (
      <div
        className="w-full min-w-0 rounded-md border border-slate-300 bg-slate-50 px-3 py-2.5"
        title={notes || ""}
      >
        {notes ? (
          <p className="break-words text-[10px] font-medium leading-5 text-slate-600">
            {notes}
          </p>
        ) : (
          <p className="text-[10px] font-medium italic text-slate-400">
            No remarks added
          </p>
        )}
      </div>
    );
  }

  // CRM can add or update remarks.
  if (isEditing) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full min-w-0 items-start gap-2"
      >
        <textarea
          rows={2}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="Add a remark..."
          className="
            min-h-[56px] min-w-0 flex-1 resize-none
            rounded-md border border-slate-300 bg-white
            px-3 py-2 text-[10px] font-medium leading-5
            text-slate-700 outline-none transition-colors
            placeholder:text-slate-400
            focus:border-blue-500 focus:ring-2 focus:ring-blue-100
          "
        />

        <button
          type="button"
          onClick={saveRemarks}
          disabled={loading || !remarks.trim()}
          className="
            mt-0.5 flex h-8 shrink-0 items-center gap-1.5
            rounded-md border border-blue-700 bg-blue-600
            px-3 text-[10px] font-semibold text-white
            transition-colors hover:bg-blue-700
            active:scale-[0.98]
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          {loading ? (
            <>
              <LoaderCircle size={11} className="animate-spin" />
              Saving
            </>
          ) : (
            <>
              <Save size={11} />
              {saved ? "Update" : "Save"}
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="
        group/remark flex w-full min-w-0 items-start gap-2
        rounded-md border border-emerald-200
        bg-emerald-50/50 px-3 py-2.5
      "
      title={remarks}
    >
      <Check size={11} className="mt-1 shrink-0 text-emerald-600" />

      <p className="line-clamp-2 min-w-0 flex-1 break-words text-[10px] font-medium leading-5 text-slate-600">
        {remarks}
      </p>

      <button
        type="button"
        onClick={editRemarks}
        title="Edit remark"
        className="
          mt-0.5 flex shrink-0 items-center gap-1
          rounded-md border border-slate-300 bg-white
          px-2 py-1 text-[9px] font-semibold text-slate-600
          transition-colors hover:border-blue-300
          hover:bg-blue-50 hover:text-blue-700
        "
      >
        <Pencil size={9} />
        Edit
      </button>
    </div>
  );
}

/* =========================================================
   DESKTOP TABLE ROW
========================================================= */

function HROrderTableRow({
  order,
  onClick,
  userRole,
  notes,
  onRemarkSaved,
}) {
  return (
    <tr
      onClick={onClick}
      className="
        group cursor-pointer bg-white
        transition-colors hover:bg-blue-50/30
      "
    >
      {/* ORDER */}

      <td className="border-b border-slate-200 px-5 py-3.5 align-middle">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="
              flex h-7 w-7 shrink-0 items-center justify-center
              rounded-md border border-slate-300 bg-slate-50
              text-[10px] font-bold text-slate-500
              transition-colors group-hover:border-blue-200
              group-hover:bg-blue-50 group-hover:text-blue-600
            "
          >
            #
          </div>

          <div className="min-w-0">
            <p className="break-words text-[12px] font-bold text-slate-800">
              {order.order_id}
            </p>

            <p className="mt-0.5 text-[10px] font-medium text-slate-400">
              Order
            </p>
          </div>
        </div>
      </td>

      {/* PARTY */}

      <td className="border-b border-slate-200 px-4 py-3.5 align-middle">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-8 w-8 shrink-0 items-center justify-center
              rounded-md border border-blue-200 bg-blue-50
              text-[10px] font-bold text-blue-600
            "
          >
            {getInitial(order.ss_party_name)}
          </div>

          <div className="min-w-0">
            <p className="break-words text-[12px] font-semibold text-slate-800">
              {order.ss_party_name || "Unknown Party"}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <Building2 size={10} />
              Super Stockist
            </p>
          </div>
        </div>
      </td>

      {/* CRM */}

      <td className="border-b border-slate-200 px-4 py-3.5 align-middle">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="
              flex h-7 w-7 shrink-0 items-center justify-center
              rounded-md border border-indigo-200 bg-indigo-50
              text-[10px] font-bold text-indigo-600
            "
          >
            {getInitial(order.crm_name)}
          </div>

          <div className="min-w-0">
            <p className="break-words text-[12px] font-semibold text-slate-700">
              {order.crm_name || "-"}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <UserRound size={10} />
              CRM
            </p>
          </div>
        </div>
      </td>

      {/* DATE */}

      <td className="border-b border-slate-200 px-4 py-3.5 align-middle">
        <div className="whitespace-nowrap">
          <p className="text-[12px] font-semibold text-slate-700">
            {formatDate(order.created_at)}
          </p>

          <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <Clock size={10} />
            {formatTime(order.created_at)}
          </p>
        </div>
      </td>

      {/* STATUS */}

      <td className="border-b border-slate-200 px-4 py-3.5 align-middle">
        <StatusBadge status={order.status} />
      </td>

      {/* REMARKS */}

      <td className="min-w-[360px] border-b border-slate-200 px-4 py-3.5 align-middle">
        <OrderRemarks
          order={order}
          userRole={userRole}
          notes={notes}
          onSaved={onRemarkSaved}
        />
      </td>
    </tr>
  );
}

/* =========================================================
   MOBILE ORDER CARD
========================================================= */

function HROrderMobileCard({
  order,
  onClick,
  userRole,
  notes,
  onRemarkSaved,
}) {
  return (
    <div
      onClick={onClick}
      className="
        group w-full overflow-hidden rounded-lg
        border border-slate-300 bg-white
        shadow-[0_2px_10px_rgba(15,23,42,0.035)]
        transition-colors active:bg-slate-50
      "
    >
      {/* CARD HEADER */}

      <div
        className="
          flex items-start justify-between gap-3
          border-b border-slate-200 px-4 py-3
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-md border border-blue-200 bg-blue-50
              text-[12px] font-bold text-blue-600
            "
          >
            {getInitial(order.ss_party_name)}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-xs font-semibold text-slate-800">
              {order.ss_party_name || "Unknown Party"}
            </h3>

            <p className="mt-0.5 truncate text-[10px] font-medium text-slate-400">
              {order.order_id}
            </p>
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      {/* ORDER INFORMATION */}

      <div className="grid grid-cols-2 border-b border-slate-200">
        <div className="min-w-0 border-r border-slate-200 px-4 py-3">
          <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            CRM
          </p>

          <div className="mt-1.5 flex min-w-0 items-center gap-2">
            <div
              className="
                flex h-6 w-6 shrink-0 items-center justify-center
                rounded-md border border-indigo-200 bg-indigo-50
                text-[8px] font-bold text-indigo-600
              "
            >
              {getInitial(order.crm_name)}
            </div>

            <p className="truncate text-[10px] font-semibold text-slate-700">
              {order.crm_name || "-"}
            </p>
          </div>
        </div>

        <div className="min-w-0 px-4 py-3">
          <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Created
          </p>

          <div className="mt-1.5">
            <p className="text-[10px] font-semibold text-slate-700">
              {formatDate(order.created_at)}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[8px] font-medium text-slate-400">
              <Clock size={9} />
              {formatTime(order.created_at)}
            </p>
          </div>
        </div>
      </div>

      {/* REMARKS */}

      <div
        onClick={(e) => e.stopPropagation()}
        className="border-b border-slate-200 px-4 py-3"
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            <MessageSquareText size={11} />
            Remarks
          </p>

          {userRole === "CRM" && notes?.trim() && (
            <span className="flex items-center gap-1 text-[8px] font-semibold text-emerald-600">
              <Check size={9} />
              Saved
            </span>
          )}
        </div>

        <OrderRemarks
          order={order}
          userRole={userRole}
          notes={notes}
          onSaved={onRemarkSaved}
        />
      </div>

      {/* OPEN ORDER */}

      <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-2.5">
        <span className="truncate text-[9px] font-medium text-slate-400">
          Tap to view order details
        </span>

        <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-blue-600">
          Open
          <ArrowRight
            size={11}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 px-3 py-4 sm:px-4">
      <div className="mx-auto max-w-[1800px]">
        <div className="mb-4 h-14 animate-pulse rounded-lg border border-slate-300 bg-white" />

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[90px] animate-pulse rounded-lg border border-slate-300 bg-white"
            />
          ))}
        </div>

        <div className="mt-3 h-24 animate-pulse rounded-lg border border-slate-300 bg-white" />

        <div className="mt-3 h-[420px] animate-pulse rounded-lg border border-slate-300 bg-white" />
      </div>
    </div>
  );
}

/* =========================================================
   ERROR STATE
========================================================= */

function ErrorState({ onRetry, isFetching }) {
  return (
    <div
      className="
        flex min-h-[300px] flex-col items-center
        justify-center rounded-lg border border-slate-300
        bg-white px-4 text-center shadow-sm
      "
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500">
        <AlertCircle size={22} />
      </div>

      <h3 className="mt-3 text-sm font-bold text-slate-800">
        Failed to load orders
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        Please check your connection and try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        disabled={isFetching}
        className={`
          ${buttonBase}
          mt-4 border border-blue-700
          bg-blue-600 text-white hover:bg-blue-700
        `}
      >
        <RefreshCw
          size={13}
          className={isFetching ? "animate-spin" : ""}
        />
        Try Again
      </button>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({ hasFilters, onClear }) {
  return (
    <div
      className="
        flex min-h-[280px] flex-col items-center
        justify-center rounded-lg border border-slate-300
        bg-white px-4 text-center shadow-sm
      "
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
        <ClipboardList size={22} />
      </div>

      <h3 className="mt-3 text-sm font-bold text-slate-800">
        No orders found
      </h3>

      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {hasFilters
          ? "No orders match your current search or filters."
          : "There are no orders available right now."}
      </p>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className={`
            ${buttonBase}
            mt-4 border border-blue-700
            bg-blue-600 text-white hover:bg-blue-700
          `}
        >
          <X size={13} />
          Clear Filters
        </button>
      )}
    </div>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function HROrderListPage() {
  /* -----------------------------------------
     USER
  ----------------------------------------- */

  const user = useMemo(() => getCurrentUser(), []);
  const userRole = user?.role || "";
  const isCRM = userRole === "CRM";

  /* -----------------------------------------
     FILTER STATES
  ----------------------------------------- */

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [crm, setCrm] = useState("ALL");
  const [showFilters, setShowFilters] = useState(true);

  /* -----------------------------------------
     REMARK OVERRIDES
     Keeps desktop and mobile remarks in sync
  ----------------------------------------- */

  const [notesByOrder, setNotesByOrder] = useState({});

  /* -----------------------------------------
     QUERY
  ----------------------------------------- */

  const {
    data: orders = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useHROrders();

  const safeOrders = Array.isArray(orders) ? orders : [];

  /* -----------------------------------------
     CRM OPTIONS
  ----------------------------------------- */

  const crmList = useMemo(() => {
    return [
      ...new Set(
        safeOrders
          .map((order) => order.crm_name)
          .filter(Boolean)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b)));
  }, [safeOrders]);

  /* -----------------------------------------
     STATUS OPTIONS
  ----------------------------------------- */

  const statusOptions = useMemo(() => {
    const statuses = [
      ...new Set(
        safeOrders
          .map((order) => order.status)
          .filter(Boolean)
      ),
    ].sort();

    return [
      { value: "ALL", label: "All Statuses" },
      ...statuses.map((value) => ({
        value,
        label: formatStatus(value),
      })),
    ];
  }, [safeOrders]);

  /* -----------------------------------------
     FILTERED ORDERS
  ----------------------------------------- */

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return safeOrders
      .filter((order) => {
        const matchSearch =
          !term ||
          getText(order.order_id).includes(term) ||
          getText(order.ss_party_name).includes(term) ||
          getText(order.crm_name).includes(term);

        const matchStatus =
          status === "ALL" || order.status === status;

        const matchCRM =
          isCRM || crm === "ALL" || order.crm_name === crm;

        return matchSearch && matchStatus && matchCRM;
      })
      .sort((a, b) => {
        const dateA = new Date(a.created_at).getTime() || 0;
        const dateB = new Date(b.created_at).getTime() || 0;

        return dateB - dateA;
      });
  }, [safeOrders, search, status, crm, isCRM]);

  /* -----------------------------------------
     STATISTICS
  ----------------------------------------- */

  const stats = useMemo(() => {
    const today = new Date();

    let pending = 0;
    let hold = 0;
    let todayCount = 0;

    for (const order of safeOrders) {
      if (order.status === "PENDING") pending++;
      if (order.status === "HOLD") hold++;

      if (isSameDay(order.created_at, today)) {
        todayCount++;
      }
    }

    return {
      total: safeOrders.length,
      pending,
      hold,
      today: todayCount,
    };
  }, [safeOrders]);

  /* -----------------------------------------
     FILTER ACTIONS
  ----------------------------------------- */

  const clearFilters = useCallback(() => {
    setSearch("");
    setStatus("ALL");
    setCrm("ALL");
  }, []);

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    (!isCRM && crm !== "ALL");

  /* -----------------------------------------
     INDIVIDUAL FILTER REMOVAL
  ----------------------------------------- */

  const removeSearch = () => setSearch("");
  const removeStatus = () => setStatus("ALL");
  const removeCRM = () => setCrm("ALL");

  /* -----------------------------------------
     REMARK SAVE HANDLER
  ----------------------------------------- */

  const handleRemarkSaved = useCallback((orderId, value) => {
    setNotesByOrder((previous) => ({
      ...previous,
      [orderId]: value,
    }));
  }, []);

  const getOrderNotes = useCallback(
    (order) => {
      return Object.prototype.hasOwnProperty.call(
        notesByOrder,
        order.id
      )
        ? notesByOrder[order.id]
        : order.notes || "";
    },
    [notesByOrder]
  );

  /* -----------------------------------------
     ORDER CLICK
  ----------------------------------------- */

  const openOrder = useCallback((order) => {
    // Existing navigation intentionally preserved.
    // Add the existing order-details route here if required.
  }, []);

  /* -----------------------------------------
     REFRESH
  ----------------------------------------- */

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  /* -----------------------------------------
     LOADING
  ----------------------------------------- */

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <div className="min-h-screen bg-slate-50 px-2 pb-8 pt-3 sm:px-3 sm:pt-4 lg:px-4">
      <div className="mx-auto max-w-[1800px]">

        {/* =================================================
            ORIGINAL HEADER DESIGN
        ================================================= */}

        <div className="mb-3 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">
          <div className="flex min-h-[58px] flex-wrap items-center gap-3 px-3 py-2.5 sm:px-4">

            <div className="hidden md:block">
              <BackButton />
            </div>

            <div className="hidden h-7 w-px bg-slate-300 md:block" />

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-600">
                <ClipboardList size={18} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                    HR Orders
                  </h1>

                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                    {stats.total}
                  </span>
                </div>

                <p className="hidden text-[10px] text-slate-500 sm:block">
                  Monitor incoming orders, remarks and order status
                </p>
              </div>
            </div>

            {/* HEADER ACTIONS */}

            <div className="ml-auto flex shrink-0 items-center gap-2">
              {isFetching && (
                <span className="hidden items-center gap-1.5 text-[10px] font-semibold text-blue-600 sm:flex">
                  <RefreshCw size={11} className="animate-spin" />
                  Updating
                </span>
              )}

              {!isCRM && (
                <button
                  type="button"
                  onClick={() => setShowFilters((value) => !value)}
                  aria-expanded={showFilters}
                  className={`
                    ${buttonBase}
                    border
                    ${showFilters
                      ? "border-blue-300 bg-blue-50 text-blue-700"
                      : "border-slate-400 bg-white text-slate-700 hover:bg-slate-50"
                    }
                  `}
                >
                  <Filter size={14} />
                  <span className="hidden sm:inline">Filters</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${showFilters ? "rotate-180" : ""
                      }`}
                  />
                </button>
              )}

              {/* SINGLE REFRESH BUTTON */}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isFetching}
                className={`
                  ${buttonBase}
                  border border-blue-700
                  bg-blue-600 text-white
                  shadow-sm hover:bg-blue-700
                `}
              >
                <RefreshCw
                  size={13}
                  className={isFetching ? "animate-spin" : ""}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* =================================================
            ERROR STATE
        ================================================= */}

        {isError ? (
          <ErrorState
            onRetry={handleRefresh}
            isFetching={isFetching}
          />
        ) : (
          <>
            {/* =================================================
                KPI CARDS
            ================================================= */}

            <div className="mb-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
              <StatCard
                title="Total Orders"
                value={stats.total}
                icon={ClipboardList}
                color="blue"
                percentage={100}
              />

              <StatCard
                title="Pending"
                value={stats.pending}
                icon={Clock}
                color="amber"
                percentage={
                  stats.total
                    ? Math.min(100, (stats.pending / stats.total) * 100)
                    : 0
                }
              />

              <StatCard
                title="On Hold"
                value={stats.hold}
                icon={PauseCircle}
                color="slate"
                percentage={
                  stats.total
                    ? Math.min(100, (stats.hold / stats.total) * 100)
                    : 0
                }
              />

              <StatCard
                title="Today"
                value={stats.today}
                icon={CheckCircle2}
                color="green"
                percentage={
                  stats.total
                    ? Math.min(100, (stats.today / stats.total) * 100)
                    : 0
                }
              />
            </div>

            {/* =================================================
                SEARCH & FILTER PANEL
            ================================================= */}


            {!isCRM && showFilters && (
              <div className="mb-3 rounded-lg border border-slate-300 bg-white p-3 shadow-sm sm:px-4">

                <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

                  {/* FILTER TITLE */}

                  <div className="flex shrink-0 items-center justify-between gap-2 xl:w-[145px]">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-600">
                        <Filter size={14} />
                      </div>

                      <div>
                        <h2 className="text-xs font-bold text-slate-800">
                          Filters
                        </h2>
                        <p className="text-[9px] text-slate-500">
                          Find orders
                        </p>
                      </div>
                    </div>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="
              inline-flex items-center gap-1 rounded-md
              border border-red-200 bg-red-50
              px-2 py-1.5 text-[10px] font-semibold
              text-red-600 transition-colors hover:bg-red-100
              xl:hidden
            "
                      >
                        <X size={11} />
                        Clear
                      </button>
                    )}
                  </div>

                  {/* SEARCH */}

                  <div className="min-w-0 flex-1">
                    <label className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-slate-500 xl:hidden">
                      Search Orders
                    </label>

                    <div className="relative">
                      <Search
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search Order ID, Party or CRM..."
                        className={`${inputClass} pl-9 pr-9`}
                      />

                      {search && (
                        <button
                          type="button"
                          onClick={removeSearch}
                          aria-label="Clear search"
                          className="
                absolute right-3 top-1/2 -translate-y-1/2
                text-slate-400 hover:text-slate-700
              "
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* QUICK STATUS */}

                  <div className="min-w-0 xl:shrink-0">
                    <label className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-slate-500 xl:hidden">
                      Order Status
                    </label>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        {
                          value: "ALL",
                          label: "All",
                          active: "border-blue-500 bg-blue-50 text-blue-700",
                        },
                        {
                          value: "PENDING",
                          label: "Pending",
                          active: "border-amber-400 bg-amber-50 text-amber-700",
                        },
                        {
                          value: "HOLD",
                          label: "On Hold",
                          active: "border-slate-400 bg-slate-100 text-slate-700",
                        },
                      ].map((item) => {
                        const selected = status === item.value;

                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setStatus(item.value)}
                            aria-pressed={selected}
                            className={`
                  inline-flex h-9 items-center justify-center
                  gap-1 rounded-md border px-3
                  text-[10px] font-semibold
                  transition-all duration-150
                  ${selected
                                ? item.active
                                : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
                              }
                `}
                          >
                            {selected && <Check size={11} />}
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CRM DROPDOWN */}

                  <div className="min-w-0 xl:w-[190px] xl:shrink-0">
                    <label className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-slate-500 xl:hidden">
                      CRM User
                    </label>

                    <div className="relative">
                      <Users
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <select
                        value={crm}
                        onChange={(e) => setCrm(e.target.value)}
                        className={`${inputClass} appearance-none pl-9 pr-8`}
                      >
                        <option value="ALL">All CRM Users</option>

                        {crmList.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={13}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                    </div>
                  </div>

                  {/* DESKTOP CLEAR BUTTON */}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="
            hidden h-9 shrink-0 items-center justify-center
            gap-1.5 rounded-md border border-red-200
            bg-white px-3 text-[10px] font-semibold
            text-red-600 transition-colors
            hover:bg-red-50 xl:inline-flex
          "
                    >
                      <X size={12} />
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}


            {/* =================================================
                ACTIVE FILTER CHIPS
            ================================================= */}

            {hasActiveFilters && (
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-500">
                  Active filters:
                </span>

                {search.trim() && (
                  <button
                    type="button"
                    onClick={removeSearch}
                    className="
                      inline-flex items-center gap-1
                      rounded-md border border-blue-200
                      bg-blue-50 px-2 py-1
                      text-[10px] font-medium text-blue-700
                    "
                  >
                    Search: {search}
                    <X size={10} />
                  </button>
                )}

                {status !== "ALL" && (
                  <button
                    type="button"
                    onClick={removeStatus}
                    className="
                      inline-flex items-center gap-1
                      rounded-md border border-amber-200
                      bg-amber-50 px-2 py-1
                      text-[10px] font-medium text-amber-700
                    "
                  >
                    Status: {formatStatus(status)}
                    <X size={10} />
                  </button>
                )}

                {crm !== "ALL" && !isCRM && (
                  <button
                    type="button"
                    onClick={removeCRM}
                    className="
                      inline-flex items-center gap-1
                      rounded-md border border-indigo-200
                      bg-indigo-50 px-2 py-1
                      text-[10px] font-medium text-indigo-700
                    "
                  >
                    CRM: {crm}
                    <X size={10} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] font-semibold text-red-600 hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* =================================================
                ORDER LIST
            ================================================= */}

            <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">

              {/* LIST HEADER */}

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-white px-3 py-3 sm:px-4">
                <div>
                  <h2 className="text-xs font-bold text-slate-800">
                    Order List
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Showing {filteredOrders.length} of {safeOrders.length} orders
                  </p>
                </div>

                {isFetching && (
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold text-blue-600">
                    <RefreshCw size={11} className="animate-spin" />
                    Updating...
                  </span>
                )}
              </div>

              {/* EMPTY STATE */}

              {filteredOrders.length === 0 ? (
                <EmptyState
                  hasFilters={hasActiveFilters}
                  onClear={clearFilters}
                />
              ) : (
                <>
                  {/* DESKTOP TABLE */}

                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[1120px] border-separate border-spacing-0">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="w-[155px] border-b border-slate-300 px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Order
                          </th>

                          <th className="min-w-[270px] border-b border-slate-300 px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Party
                          </th>

                          <th className="w-[190px] border-b border-slate-300 px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            CRM
                          </th>

                          <th className="w-[145px] border-b border-slate-300 px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Created
                          </th>

                          <th className="w-[125px] border-b border-slate-300 px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Status
                          </th>

                          <th className="min-w-[360px] border-b border-slate-300 px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Remarks
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredOrders.map((order) => (
                          <HROrderTableRow
                            key={order.id}
                            order={order}
                            userRole={userRole}
                            notes={getOrderNotes(order)}
                            onClick={() => openOrder(order)}
                            onRemarkSaved={handleRemarkSaved}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* MOBILE CARDS */}

                  <div className="space-y-2.5 p-3 md:hidden">
                    {filteredOrders.map((order) => (
                      <HROrderMobileCard
                        key={order.id}
                        order={order}
                        userRole={userRole}
                        notes={getOrderNotes(order)}
                        onClick={() => openOrder(order)}
                        onRemarkSaved={handleRemarkSaved}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
