
import { useMemo, useState, useCallback } from "react";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useCachedSSUsers } from "../../auth/useSS";
import { FaCalendarAlt, FaFilter, FaTimes } from "react-icons/fa";
import { IoChevronBack } from "react-icons/io5";
import axios from "../../api/axios";

// ------------------------------------------------------
// CONSTANTS
// ------------------------------------------------------

const EMPTY_FILTERS = {
    order_id: "",
    party_name: "",
    from_date: "",
    to_date: "",
};

const STATUS_OPTIONS = [
    { value: "ALL", label: "All Status" },
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "HOLD", label: "Hold" },
];

const STATUS_STYLES = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    APPROVED: "bg-green-50 text-green-700 border-green-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    HOLD: "bg-gray-100 text-gray-700 border-gray-200",
};

// ------------------------------------------------------
// REUSABLE FILTER FIELDS
// ------------------------------------------------------

const FilterFields = ({
    filters,
    setFilters,
    filteredParties,
    showSuggestions,
    setShowSuggestions,
    isPartyVisible,
}) => {
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    return (
        <div className="space-y-3">
            {/* ORDER ID */}
            <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Order ID
                </label>

                <input
                    type="text"
                    name="order_id"
                    value={filters.order_id || ""}
                    onChange={handleChange}
                    placeholder="Search order ID"
                    className="w-full h-9 px-2.5 text-xs border border-gray-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100"
                />
            </div>

            {/* PARTY NAME */}
            {isPartyVisible && (
                <div className="relative">
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                        Party Name
                    </label>

                    <input
                        type="text"
                        name="party_name"
                        value={filters.party_name || ""}
                        onChange={(e) => {
                            handleChange(e);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        placeholder="Search party"
                        autoComplete="off"
                        className="w-full h-9 px-2.5 text-xs border border-gray-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100"
                    />

                    {showSuggestions && filters.party_name?.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-300 rounded-md max-h-40 overflow-y-auto z-[70] shadow-lg">
                            {filteredParties.length > 0 ? (
                                filteredParties.map((party) => (
                                    <button
                                        type="button"
                                        key={party.id}
                                        onClick={() => {
                                            setFilters((prev) => ({
                                                ...prev,
                                                party_name: party.party_name,
                                            }));

                                            setShowSuggestions(false);
                                        }}
                                        className="w-full text-left px-3 py-1 text-xs text-gray-700 hover:bg-blue-50 border-b border-gray-100 last:border-0"
                                    >
                                        {party.party_name}
                                    </button>
                                ))
                            ) : (
                                <div className="px-3 py-1 text-xs text-gray-500">
                                    No match found
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* FROM DATE */}
            <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    From Date
                </label>

                <input
                    type="date"
                    name="from_date"
                    value={filters.from_date || ""}
                    onChange={handleChange}
                    className="w-full h-9 px-2 text-xs border border-gray-300 rounded-md outline-none focus:border-blue-500"
                />
            </div>

            {/* TO DATE */}
            <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    To Date
                </label>

                <input
                    type="date"
                    name="to_date"
                    value={filters.to_date || ""}
                    onChange={handleChange}
                    min={filters.from_date || undefined}
                    className="w-full h-9 px-2 text-xs border border-gray-300 rounded-md outline-none focus:border-blue-500"
                />
            </div>
        </div>
    );
};

// ------------------------------------------------------
// TRACKING FILTER - SAME FILE
// ------------------------------------------------------

const TrackingFilter = ({
    open,
    setOpen,
    filters,
    setFilters,
    onApply,
    user,
}) => {
    const { data: ssUsers = [] } = useCachedSSUsers();

    const [showSuggestions, setShowSuggestions] = useState(false);

    const isPartyVisible =
        user?.role === "ADMIN" || user?.role === "CRM";

    const filteredParties = useMemo(() => {
        const search = (filters.party_name || "").trim().toLowerCase();

        if (!search) return [];

        return ssUsers.filter((party) =>
            (party.party_name || "").toLowerCase().includes(search)
        );
    }, [ssUsers, filters.party_name]);

    const handleApply = () => {
        onApply(filters);
        setShowSuggestions(false);
        setOpen(false);
    };

    const handleClear = () => {
        const clearedFilters = { ...EMPTY_FILTERS };

        setFilters(clearedFilters);
        onApply(clearedFilters);

        setShowSuggestions(false);
        setOpen(false);
    };

    const filterFields = (
        <FilterFields
            filters={filters}
            setFilters={setFilters}
            filteredParties={filteredParties}
            showSuggestions={showSuggestions}
            setShowSuggestions={setShowSuggestions}
            isPartyVisible={isPartyVisible}
        />
    );

    const filterActions = (
        <div className="flex gap-2 pt-3 border-t border-gray-200">
            <button
                type="button"
                onClick={handleClear}
                className="flex-1 h-8 rounded-md border border-gray-300 bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition"
            >
                Clear
            </button>

            <button
                type="button"
                onClick={handleApply}
                className="flex-1 h-8 rounded-md bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
            >
                Apply Filters
            </button>
        </div>
    );

    return (
        <>
            {/* DESKTOP FILTER PANEL */}
            <aside className="hidden md:block bg-white border border-gray-300 rounded-md p-3 h-fit">
                <div className="flex items-center gap-2 pb-3 mb-3 border-b border-gray-200">
                    <FaFilter className="text-blue-600 text-xs" />

                    <h3 className="text-sm font-semibold text-gray-800">
                        Filters
                    </h3>
                </div>

                {filterFields}

                <div className="mt-4">
                    {filterActions}
                </div>
            </aside>

            {/* MOBILE FILTER DRAWER */}
            {open && (
                <div className="md:hidden fixed inset-0 z-[100]">
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setOpen(false)}
                    />

                    <div className="absolute right-0 top-0 h-full w-[ min(88%,360px)] bg-white shadow-xl flex flex-col">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                            <div className="flex items-center gap-2">
                                <FaFilter className="text-blue-600 text-sm" />

                                <h3 className="text-sm font-semibold text-gray-800">
                                    Filter Orders
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4">
                            {filterFields}
                        </div>

                        <div className="p-4 border-t border-gray-200">
                            {filterActions}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

// ------------------------------------------------------
// MAIN TRACKING ORDERS PAGE
// ------------------------------------------------------

const TrackingOrdersPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const isAdmin = user?.role === "ADMIN";
    const isPartyVisible =
        user?.role === "ADMIN" || user?.role === "CRM";

    const [selectedOrders, setSelectedOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Temporary filters: typing does not trigger API
    const [tempFilters, setTempFilters] = useState({
        ...EMPTY_FILTERS,
    });

    // Applied filters: passed to orders hook
    const [appliedFilters, setAppliedFilters] = useState({
        ...EMPTY_FILTERS,
    });

    const {
        data: orders = [],
        isLoading,
        isError,
        refetch,
    } = useOrders(appliedFilters);

    // --------------------------------------------------
    // APPLY FILTERS
    // --------------------------------------------------

    const handleApplyFilters = useCallback((nextFilters) => {
        setAppliedFilters({ ...nextFilters });
    }, []);

    // --------------------------------------------------
    // STATUS FILTER
    // --------------------------------------------------

    const filteredOrders = useMemo(() => {
        if (statusFilter === "ALL") return orders;

        return orders.filter(
            (order) => order.status === statusFilter
        );
    }, [orders, statusFilter]);

    // --------------------------------------------------
    // SELECTION
    // --------------------------------------------------

    const selectedOrderSet = useMemo(
        () => new Set(selectedOrders),
        [selectedOrders]
    );

    const allVisibleSelected =
        filteredOrders.length > 0 &&
        filteredOrders.every((order) =>
            selectedOrderSet.has(order.id)
        );

    const toggleSelectOrder = useCallback((id) => {
        setSelectedOrders((prev) =>
            prev.includes(id)
                ? prev.filter((orderId) => orderId !== id)
                : [...prev, id]
        );
    }, []);

    const selectAllOrders = useCallback(() => {
        const visibleIds = filteredOrders.map((order) => order.id);

        if (visibleIds.length === 0) return;

        setSelectedOrders((prev) => {
            const allSelected = visibleIds.every((id) =>
                prev.includes(id)
            );

            if (allSelected) {
                // Only unselect currently visible orders
                return prev.filter(
                    (id) => !visibleIds.includes(id)
                );
            }

            // Select visible orders without duplicates
            return Array.from(
                new Set([...prev, ...visibleIds])
            );
        });
    }, [filteredOrders]);

    // --------------------------------------------------
    // BULK DELETE
    // --------------------------------------------------

    const handleDelete = async () => {
        if (!isAdmin || selectedOrders.length === 0 || isDeleting) {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${selectedOrders.length} selected order(s)? This action cannot be undone.`
        );

        if (!confirmed) return;

        setIsDeleting(true);

        try {
            await axios.post("/crm/orders/bulk-delete/", {
                order_ids: selectedOrders,
            });

            setSelectedOrders([]);

            await refetch();

            alert("Selected orders deleted successfully.");
        } catch (error) {
            console.error("Bulk delete failed:", error);
            alert("Delete failed. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    };

    // --------------------------------------------------
    // DATE / TIME FORMAT
    // --------------------------------------------------

    const formatDate = (dateValue) => {
        if (!dateValue) return "-";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleDateString("en-IN");
    };

    const formatTime = (dateValue) => {
        if (!dateValue) return "-";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    // --------------------------------------------------
    // LOADING
    // --------------------------------------------------

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-[3px] border-blue-200 border-t-blue-600 rounded-full animate-spin" />

                <p className="text-sm text-gray-600">
                    Loading tracking orders...
                </p>
            </div>
        );
    }

    // --------------------------------------------------
    // ERROR
    // --------------------------------------------------

    if (isError) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-4">
                <p className="text-sm font-semibold text-red-600">
                    Unable to load orders.
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="px-4 py-1 rounded-md bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    // --------------------------------------------------
    // TABLE COLUMN COUNT
    // --------------------------------------------------

    const totalColumns =
        6 + (isAdmin ? 1 : 0) + (isPartyVisible ? 1 : 0);

    return (
        <div className=" bg-gray-50">
            {/* ------------------------------------------
                MOBILE HEADER
            ------------------------------------------ */}

            <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-12 bg-white border-b border-gray-300 shadow-sm flex items-center justify-between px-3">
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="w-8 h-8 flex items-center justify-center text-gray-700 hover:text-blue-600"
                    aria-label="Go back"
                >
                    <IoChevronBack className="text-xl" />
                </button>

                <div className="text-xs text-gray-700 font-medium">
                    Tracking Orders{" "}
                    <span className="font-bold text-blue-700">
                        ({orders.length})
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="h-8 px-3 flex items-center gap-2 text-xs font-semibold text-blue-700 border border-blue-200 rounded-md bg-blue-50"
                >
                    <FaFilter />
                    Filters
                </button>
            </div>

            {/* ------------------------------------------
                MAIN CONTENT
            ------------------------------------------ */}

            <div className="pt-14 md:pt-0 px-2 sm:px-3 pb-5">
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-3 items-start">

                    {/* ----------------------------------
                        ORDERS TABLE
                    ---------------------------------- */}

                    <section className="min-w-0 bg-white border border-gray-300 rounded overflow-hidden">
                        {/* TABLE TOP BAR */}

                        <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-gray-200">
                            <div>
                                <h2 className="text-sm font-semibold text-gray-800">
                                    Tracking Orders
                                </h2>

                                <p className="text-[10px] text-gray-500 mt-0.5">
                                    {filteredOrders.length} orders found
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <label className="text-[10px] text-gray-500 hidden sm:block">
                                    Status
                                </label>

                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="h-8 max-w-[135px] px-2 text-xs border border-gray-300 rounded-md bg-white outline-none focus:border-blue-500"
                                >
                                    {STATUS_OPTIONS.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* TABLE SCROLL AREA */}

                        <div className="overflow-auto max-h-[calc(88dvh-120px)] md:max-h-[calc(88dvh-125px)]">
                            <table className="w-full min-w-[760px] border-collapse text-center text-xs">
                                <thead className="sticky top-0 z-20 bg-blue-50">
                                    <tr className="text-gray-700">
                                        {isAdmin && (
                                            <th className="border border-gray-300 px-2 py-1 w-9">
                                                <input
                                                    type="checkbox"
                                                    checked={allVisibleSelected}
                                                    onChange={selectAllOrders}
                                                    disabled={filteredOrders.length === 0}
                                                    className="w-3.5 h-3.5 cursor-pointer accent-blue-600"
                                                    aria-label="Select all visible orders"
                                                />
                                            </th>
                                        )}

                                        <th className="border border-gray-300 px-2 py-1 w-10">
                                            #
                                        </th>

                                        <th className="border border-gray-300 px-3 py-1">
                                            Order ID
                                        </th>

                                        {isPartyVisible && (
                                            <th className="border border-gray-300 px-3 py-1">
                                                Party
                                            </th>
                                        )}

                                        <th className="border border-gray-300 px-3 py-1">
                                            Status
                                        </th>

                                        <th className="border border-gray-300 px-3 py-1">
                                            Date
                                        </th>

                                        <th className="border border-gray-300 px-3 py-1">
                                            Time
                                        </th>

                                        <th className="border border-gray-300 px-3 py-1">
                                            View
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredOrders.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={totalColumns}
                                                className="border border-gray-200 py-10 text-gray-500"
                                            >
                                                No orders found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredOrders.map((order, index) => {
                                            const isSelected =
                                                selectedOrderSet.has(order.id);

                                            const statusStyle =
                                                STATUS_STYLES[order.status] ||
                                                "bg-gray-50 text-gray-700 border-gray-200";

                                            return (
                                                <tr
                                                    key={order.id}
                                                    className={`transition-colors ${
                                                        isSelected
                                                            ? "bg-yellow-50"
                                                            : index % 2 === 0
                                                            ? "bg-white"
                                                            : "bg-gray-50"
                                                    } hover:bg-blue-50`}
                                                >
                                                    {isAdmin && (
                                                        <td className="border border-gray-200 px-2 py-1">
                                                            <input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={() =>
                                                                    toggleSelectOrder(
                                                                        order.id
                                                                    )
                                                                }
                                                                className="w-3.5 h-3.5 cursor-pointer accent-blue-600"
                                                                aria-label={`Select order ${order.order_id}`}
                                                            />
                                                        </td>
                                                    )}

                                                    <td className="border border-gray-200 px-2 py-1 text-gray-500">
                                                        {index + 1}
                                                    </td>

                                                    <td className="border border-gray-200 px-3 py-1 font-semibold text-gray-800">
                                                        {order.order_id}
                                                    </td>

                                                    {isPartyVisible && (
                                                        <td className="border border-gray-200 px-3 py-1 text-gray-700">
                                                            {order.ss_name || "-"}
                                                        </td>
                                                    )}

                                                    <td className="border border-gray-200 px-3 py-1">
                                                        <span
                                                            className={`inline-flex items-center px-2 py-1 rounded border text-[10px] font-semibold ${statusStyle}`}
                                                        >
                                                            {order.status || "-"}
                                                        </span>
                                                    </td>

                                                    <td className="border border-gray-200 px-3 py-1 whitespace-nowrap text-gray-600">
                                                        <FaCalendarAlt className="inline mr-1 text-gray-400" />

                                                        {formatDate(
                                                            order.created_at
                                                        )}
                                                    </td>

                                                    <td className="border border-gray-200 px-3 py-1 whitespace-nowrap text-gray-600">
                                                        {formatTime(
                                                            order.created_at
                                                        )}
                                                    </td>

                                                    <td className="border border-gray-200 px-3 py-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/orders-tracking/${order.order_id}`
                                                                )
                                                            }
                                                            className="px-2.5 py-1 rounded border border-blue-200 bg-blue-50 text-blue-700 text-[11px] font-semibold hover:bg-blue-100 transition"
                                                        >
                                                            Open
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* ----------------------------------
                            TABLE FOOTER
                        ---------------------------------- */}

                        <div className="min-h-10 px-3 py-1 flex flex-wrap items-center justify-between gap-2 bg-gray-50 border-t border-gray-300">
                            <p className="text-[11px] text-gray-600">
                                Showing{" "}
                                <strong className="text-gray-800">
                                    {filteredOrders.length}
                                </strong>{" "}
                                orders
                            </p>

                            {isAdmin && (
                                <div className="flex items-center gap-2">
                                    {selectedOrders.length > 0 && (
                                        <span className="text-[10px] text-gray-600">
                                            {selectedOrders.length} selected
                                        </span>
                                    )}

                                    <button
                                        type="button"
                                        disabled={
                                            selectedOrders.length === 0 ||
                                            isDeleting
                                        }
                                        onClick={handleDelete}
                                        className={`h-8 px-3 rounded-md text-[11px] font-semibold transition flex items-center gap-2 ${
                                            selectedOrders.length === 0 ||
                                            isDeleting
                                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                : "bg-red-600 text-white hover:bg-red-700"
                                        }`}
                                    >
                                        {isDeleting && (
                                            <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        )}

                                        {isDeleting
                                            ? "Deleting..."
                                            : `Permanent Delete (${selectedOrders.length})`}
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ----------------------------------
                        DESKTOP FILTER
                    ---------------------------------- */}

                    <TrackingFilter
                        open={drawerOpen}
                        setOpen={setDrawerOpen}
                        filters={tempFilters}
                        setFilters={setTempFilters}
                        onApply={handleApplyFilters}
                        user={user}
                    />
                </div>
            </div>
        </div>
    );
};

export default TrackingOrdersPage;
