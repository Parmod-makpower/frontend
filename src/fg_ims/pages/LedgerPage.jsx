
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getFGIMS,
  refreshFGIMS,
  postFGIMS,
  errorMessage,
  rowsOf,
} from "../api/fgImsApi";

import { useAuth } from "../../context/AuthContext";

import {
  canManualMove,
  todayISO,
  fmt,
  dateLabel,
  exportRowsToCsv,
} from "../components/fgimsUtils";

import {
  PageTitle,
  Panel,
  Spinner,
  ErrorState,
  DataTable,
  inputClass,
  selectClass,
  btnSecondary,
  PageControls,
} from "../components/FGIMSUI";

import toast from "react-hot-toast";

const SOURCES = [
  "PURCHASE",
  "REJECTION",
  "REWORK",
  "PARTY",
  "PERSON",
  "OPENING",
  "ADJUSTMENT",
  "RETURN",
  "OTHER",
];

const emptyLine = () => ({
  id: Math.random().toString(36).slice(2),
  product_id: "",
  product_query: "",
  quantity: "",
});

const INITIAL_FILTERS = {
  location: "",
  source: "",
  direction: "",
  from_date: "",
  to_date: "",
};

export default function LedgerPage() {
  const { user } = useAuth();

  const allow = canManualMove(user);

  const [rows, setRows] = useState([]);
  const [locations, setLocations] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [stockMap, setStockMap] = useState({});

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Stock Entry Metadata

  const [entryMeta, setEntryMeta] = useState({
    transaction_date: todayISO(),
    direction: "IN",
    source: "PURCHASE",
    location: "",
    party_name: "",
    reference: "",
    remarks: "",
  });

  // Spreadsheet Rows

  const [lines, setLines] = useState([
    emptyLine(),
    emptyLine(),
    emptyLine(),
    emptyLine(),
    emptyLine(),
  ]);

  const [activeDropdownRow, setActiveDropdownRow] = useState(null);

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    setError("");

    try {
      const [ledgerResult, locationResult, productResult] =
        await Promise.all([
          (force ? refreshFGIMS : getFGIMS)("ledger", {
            ...Object.fromEntries(
              Object.entries(filters).filter(([, value]) => value)
            ),
            page,
            page_size: 50,
          }),

          (force ? refreshFGIMS : getFGIMS)("locations"),

          (force ? refreshFGIMS : getFGIMS)("balances", {
            page_size: 2000,
          }).catch(() => null),
        ]);

      setRows(rowsOf(ledgerResult));
      setCount(Number(ledgerResult?.count || 0));

      const locationRows = rowsOf(locationResult);

      setLocations(locationRows);

      setEntryMeta((current) => ({
        ...current,
        location:
          current.location ||
          (locationRows[0] ? String(locationRows[0].id) : ""),
      }));

      // Unique products for instant frontend search

      const productMap = new Map();

      for (const item of rowsOf(productResult)) {
        if (item.product_id && !productMap.has(String(item.product_id))) {
          productMap.set(String(item.product_id), {
            id: item.product_id,
            name: item.product_name || `Product ${item.product_id}`,
          });
        }
      }

      setProductsList(Array.from(productMap.values()));

    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  // --------------------------------------------------
  // LOCATION-WISE STOCK
  // --------------------------------------------------

  useEffect(() => {
    if (!entryMeta.location) {
      setStockMap({});
      return;
    }

    let cancelled = false;

    getFGIMS("balances", {
      location: entryMeta.location,
      page_size: 2000,
    })
      .then((result) => {
        if (cancelled) return;

        const map = {};

        for (const item of rowsOf(result)) {
          map[String(item.product_id)] = Number(
            item.quantity || 0
          );
        }

        setStockMap(map);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [entryMeta.location]);

  // --------------------------------------------------
  // UPDATE ENTRY ROW
  // --------------------------------------------------

  const updateLine = useCallback((index, patch) => {
    setLines((previous) =>
      previous.map((line, i) =>
        i === index ? { ...line, ...patch } : line
      )
    );
  }, []);

  const addLine = () => {
    setLines((previous) => [...previous, emptyLine()]);
  };

  const removeLine = (index) => {
    setLines((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setActiveDropdownRow(null);
  };

  // --------------------------------------------------
  // PRODUCT SEARCH
  // --------------------------------------------------

  const getProductMatches = useCallback(
    (query) => {
      const search = query.trim().toLowerCase();

      if (!search) {
        return productsList.slice(0, 12);
      }

      return productsList
        .filter((product) => {
          const name = String(product.name || "").toLowerCase();
          const id = String(product.id);

          return (
            name.includes(search) ||
            id === search
          );
        })
        .slice(0, 12);
    },
    [productsList]
  );

  const selectProduct = (index, product) => {
    updateLine(index, {
      product_id: String(product.id),
      product_query: product.name,
    });

    setActiveDropdownRow(null);
  };

  // --------------------------------------------------
  // VALIDATION
  // --------------------------------------------------

  const validItems = useMemo(() => {
    return lines.filter((line) => {
      const quantity = Number(line.quantity);

      return (
        Number(line.product_id) > 0 &&
        Number.isInteger(quantity) &&
        quantity > 0
      );
    });
  }, [lines]);

  const formStatus = useMemo(() => {
    if (!entryMeta.location) {
      return {
        label: "Select Location",
        ok: false,
      };
    }

    if (!validItems.length) {
      return {
        label: "Enter Item & Qty",
        ok: false,
      };
    }

    return {
      label: `Ready (${validItems.length} items)`,
      ok: true,
    };
  }, [entryMeta.location, validItems.length]);

  const totalQuantity = useMemo(
    () =>
      validItems.reduce(
        (total, item) => total + Number(item.quantity),
        0
      ),
    [validItems]
  );

  // --------------------------------------------------
  // SUBMIT STOCK IN / OUT
  // --------------------------------------------------

  const submitBatch = async (event) => {
    event.preventDefault();

    if (!entryMeta.location) {
      toast.error("Select a warehouse location first");
      return;
    }

    if (!entryMeta.transaction_date) {
      toast.error("Select transaction date");
      return;
    }

    if (!validItems.length) {
      toast.error("Select at least one product and enter valid quantity");
      return;
    }

    setSaving(true);

    try {
      // Keep existing API payload and endpoint.

      for (const item of validItems) {
        await postFGIMS("ledger", {
          product: Number(item.product_id),
          location: Number(entryMeta.location),
          direction: entryMeta.direction,
          quantity: Number(item.quantity),
          transaction_date: entryMeta.transaction_date,
          source: entryMeta.source,
          party_name: entryMeta.party_name,
          reference: entryMeta.reference,
          remarks: entryMeta.remarks,
        });
      }

      toast.success(
        `${validItems.length} stock ${entryMeta.direction} entries saved`
      );

      setLines([
        emptyLine(),
        emptyLine(),
        emptyLine(),
        emptyLine(),
        emptyLine(),
      ]);

      setEntryMeta((current) => ({
        ...current,
        party_name: "",
        reference: "",
        remarks: "",
      }));

      await load();

    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // FILTERS
  // --------------------------------------------------

  const hasFilters = Object.values(filters).some(Boolean);

  const updateFilter = (key, value) => {
    setPage(1);

    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  // --------------------------------------------------
  // CSV EXPORT
  // --------------------------------------------------

  const exportPage = () => {
    exportRowsToCsv(
      [
        "Date",
        "Product",
        "Location",
        "Type",
        "Quantity",
        "Source",
        "Party",
        "Reference",
      ],
      rows.map((row) => [
        row.transaction_date,
        row.product_name,
        row.location_name,
        row.direction,
        row.signed_quantity,
        row.source,
        row.party_name || "",
        row.reference || "",
      ]),
      `fg-ims-ledger-p${page}.csv`
    );
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <>
      <PageTitle
        eyebrow="STOCK IN / OUT & PURCHASE REGISTER"
        title="Stock In / Out & Ledger"
        subtitle="Record purchase inward, production stock, or manual outward entries and view complete movement history."
        actions={
          <>
            <button
              type="button"
              className={btnSecondary}
              onClick={() => load(true)}
              disabled={loading}
            >
              <RefreshCw
                size={13}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              className={btnSecondary}
              onClick={exportPage}
              disabled={!rows.length}
            >
              <Download size={13} />
              Export CSV
            </button>
          </>
        }
      />

      {/* ==========================================
          STOCK ENTRY SHEET
      ========================================== */}

      {allow && (
        <form
          onSubmit={submitBatch}
          className="mb-5 grid items-start gap-4 rounded border border-slate-300 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:grid-cols-[minmax(0,1fr)_350px]"
        >
          {/* LEFT: SPREADSHEET */}

          <div className="overflow-visible rounded border border-slate-300">

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-amber-300/80 px-3 py-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  Stock Entry Sheet
                </span>

                <span className="ml-2 text-[10px] font-bold text-slate-700">
                  ({entryMeta.direction === "IN"
                    ? "Purchase / Inward"
                    : "Manual Outward"})
                </span>
              </div>

              <button
                type="button"
                onClick={addLine}
                className="inline-flex h-7 items-center gap-1 rounded border border-slate-700/20 bg-white/90 px-2 text-[11px] font-bold text-slate-800 hover:bg-white"
              >
                <Plus size={12} />
                Add Row
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-300 bg-amber-100/80 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                    <th className="w-12 border-r border-slate-300 px-2 py-2 text-center">
                      Sno.
                    </th>

                    <th className="border-r border-slate-300 px-3 py-2">
                      Item Name (Search or ID)
                    </th>

                    <th className="w-28 border-r border-slate-300 px-2.5 py-2 text-right">
                      Qty
                    </th>

                    <th className="w-32 border-r border-slate-300 px-2.5 py-2 text-right">
                      Available Stock
                    </th>

                    <th className="w-10 px-2 py-2 text-center" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {lines.map((line, index) => {
                    const matches = getProductMatches(
                      line.product_query
                    );

                    const available =
                      line.product_id
                        ? stockMap[String(line.product_id)]
                        : undefined;

                    return (
                      <tr
                        key={line.id}
                        className={
                          index % 2 === 1
                            ? "bg-amber-50/30"
                            : "bg-white"
                        }
                      >
                        <td className="border-r border-slate-200 px-2 py-1.5 text-center font-semibold text-slate-500">
                          {index + 1}
                        </td>

                        {/* PRODUCT SEARCH */}

                        <td className="relative border-r border-slate-200 px-2 py-1">
                          <input
                            value={line.product_query}
                            onFocus={() =>
                              setActiveDropdownRow(index)
                            }
                            onBlur={() => {
                              setTimeout(() => {
                                setActiveDropdownRow((current) =>
                                  current === index ? null : current
                                );
                              }, 180);
                            }}
                            onChange={(event) => {
                              const value = event.target.value;

                              updateLine(index, {
                                product_query: value,
                                product_id: "",
                              });

                              setActiveDropdownRow(index);
                            }}
                            placeholder="Type item name or product ID..."
                            autoComplete="off"
                            className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                          />

                          {activeDropdownRow === index &&
                            matches.length > 0 && (
                              <div className="absolute left-0 top-full z-40 mt-1 max-h-52 w-full min-w-[240px] overflow-y-auto rounded border border-slate-300 bg-white shadow-xl sm:w-80">
                                {matches.map((product) => (
                                  <button
                                    type="button"
                                    key={product.id}
                                    onMouseDown={(event) => {
                                      event.preventDefault();

                                      selectProduct(index, product);
                                    }}
                                    className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-2.5 py-2 text-left text-xs last:border-0 hover:bg-blue-50"
                                  >
                                    <span className="truncate font-semibold text-slate-800">
                                      {product.name}
                                    </span>

                                    <span className="shrink-0 font-mono text-[10px] text-slate-400">
                                      #{product.id}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}

                          {activeDropdownRow === index &&
                            line.product_query.trim() &&
                            matches.length === 0 && (
                              <div className="absolute left-0 top-full z-40 mt-1 w-full rounded border border-slate-300 bg-white p-3 text-center text-xs text-slate-500 shadow-lg">
                                No products found
                              </div>
                            )}
                        </td>

                        {/* QUANTITY */}

                        <td className="border-r border-slate-200 px-2 py-1">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(event) =>
                              updateLine(index, {
                                quantity: event.target.value,
                              })
                            }
                            placeholder="0"
                            className="h-7 w-full rounded border border-slate-200 bg-white px-2 text-right text-xs font-extrabold tabular-nums text-slate-900 outline-none focus:border-blue-600"
                          />
                        </td>

                        {/* AVAILABLE STOCK */}

                        <td className="border-r border-slate-200 px-2.5 py-1.5 text-right font-bold tabular-nums text-slate-700">
                          {available !== undefined
                            ? fmt(available)
                            : "—"}
                        </td>

                        {/* REMOVE ROW */}

                        <td className="px-1.5 py-1 text-center">
                          {lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeLine(index)}
                              className="text-slate-400 transition hover:text-rose-600"
                              title="Remove row"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-[11px] font-semibold text-slate-500">
                Total Items: {validItems.length}
              </span>

              <span className="text-xs font-extrabold tabular-nums text-slate-800">
                Total Qty: {fmt(totalQuantity)}
              </span>
            </div>
          </div>

          {/* RIGHT: ENTRY DETAILS */}

          <div className="space-y-3">

            {/* STATUS */}

            <div
              className={`flex items-center justify-between rounded px-3 py-2 text-xs font-extrabold text-white ${
                formStatus.ok
                  ? "bg-emerald-600"
                  : "bg-rose-600"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {formStatus.ok ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <AlertCircle size={14} />
                )}

                {formStatus.label}
              </span>

              <span className="text-[10px] uppercase tracking-wider opacity-90">
                {entryMeta.direction}
              </span>
            </div>

            {/* DETAILS GRID */}

            <div className="divide-y divide-slate-200 rounded border border-slate-300">

              {/* DATE */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  Date
                </div>

                <input
                  type="date"
                  required
                  value={entryMeta.transaction_date}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      transaction_date: event.target.value,
                    }))
                  }
                  className="h-8 w-full min-w-0 px-2.5 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              {/* NATURE */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  Nature
                </div>

                <select
                  value={entryMeta.direction}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      direction: event.target.value,
                    }))
                  }
                  className="h-8 w-full min-w-0 px-2 text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="IN">
                    In (Stock IN +)
                  </option>

                  <option value="OUT">
                    Out (Stock OUT -)
                  </option>
                </select>
              </div>

              {/* SOURCE */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  Source Type
                </div>

                <select
                  value={entryMeta.source}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      source: event.target.value,
                    }))
                  }
                  className="h-8 w-full min-w-0 px-2 text-xs font-semibold text-slate-800 outline-none"
                >
                  {SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>

              {/* LOCATION */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  Location
                </div>

                <select
                  required
                  value={entryMeta.location}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      location: event.target.value,
                    }))
                  }
                  className="h-8 w-full min-w-0 px-2 text-xs font-semibold text-slate-800 outline-none"
                >
                  <option value="">
                    Select location
                  </option>

                  {locations.map((location) => (
                    <option
                      key={location.id}
                      value={location.id}
                    >
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* RECEIVED FROM / ISSUED TO */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  {entryMeta.direction === "IN"
                    ? "Received From"
                    : "Issued To"}
                </div>

                <input
                  value={entryMeta.party_name}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      party_name: event.target.value,
                    }))
                  }
                  placeholder="Dept / Supplier / Party..."
                  className="h-8 w-full min-w-0 px-2.5 text-xs text-slate-800 outline-none"
                />
              </div>

              {/* REFERENCE */}

              <div className="grid grid-cols-[115px_minmax(0,1fr)] items-center">
                <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                  Challan / Ref
                </div>

                <input
                  value={entryMeta.reference}
                  onChange={(event) =>
                    setEntryMeta((current) => ({
                      ...current,
                      reference: event.target.value,
                    }))
                  }
                  placeholder="Invoice / GRN / Slip no."
                  className="h-8 w-full min-w-0 px-2.5 text-xs text-slate-800 outline-none"
                />
              </div>
            </div>

            {/* REMARKS */}

            <div className="overflow-hidden rounded border border-slate-300">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-slate-700">
                Remarks
              </div>

              <textarea
                rows={2}
                value={entryMeta.remarks}
                onChange={(event) =>
                  setEntryMeta((current) => ({
                    ...current,
                    remarks: event.target.value,
                  }))
                }
                placeholder="Enter remarks..."
                className="w-full resize-y bg-white p-2.5 text-xs text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={saving || !formStatus.ok}
              className="flex h-10 w-full items-center justify-center gap-2 rounded bg-amber-500 px-4 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-600 active:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Saving entries...
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  Submit
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ==========================================
          HISTORICAL LEDGER REGISTER
      ========================================== */}

      <Panel
        title={`Ledger entries · ${fmt(count)}`}
        subtitle="Filter movements by location, source, direction, or date range"
        action={
          hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Reset all filters
            </button>
          )
        }
      >
        {/* FILTERS */}

        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">

          <select
            className={selectClass}
            value={filters.location}
            onChange={(event) =>
              updateFilter("location", event.target.value)
            }
          >
            <option value="">All locations</option>

            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>

          <select
            className={selectClass}
            value={filters.source}
            onChange={(event) =>
              updateFilter("source", event.target.value)
            }
          >
            <option value="">All sources</option>

            {SOURCES.concat(["DISPATCH", "TRANSFER"]).map(
              (source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              )
            )}
          </select>

          <select
            className={selectClass}
            value={filters.direction}
            onChange={(event) =>
              updateFilter("direction", event.target.value)
            }
          >
            <option value="">Direction: IN & OUT</option>
            <option value="IN">IN only</option>
            <option value="OUT">OUT only</option>
          </select>

          <input
            type="date"
            aria-label="From date"
            className={inputClass}
            value={filters.from_date}
            onChange={(event) =>
              updateFilter("from_date", event.target.value)
            }
          />

          <input
            type="date"
            aria-label="To date"
            className={inputClass}
            value={filters.to_date}
            onChange={(event) =>
              updateFilter("to_date", event.target.value)
            }
          />
        </div>

        {/* TABLE */}

        {error ? (
          <ErrorState
            error={error}
            onRetry={load}
          />
        ) : loading ? (
          <Spinner label="Loading stock ledger..." />
        ) : (
          <>
            <DataTable
              compact
              rows={rows}
              empty="No stock movements match these filters"
              columns={[
                {
                  key: "transaction_date",
                  label: "Date",
                  render: dateLabel,
                  nowrap: true,
                },

                {
                  key: "product_name",
                  label: "Product",
                  render: (value) => (
                    <b className="font-semibold text-slate-800">
                      {value}
                    </b>
                  ),
                },

                {
                  key: "location_name",
                  label: "Location",
                  nowrap: true,
                },

                {
                  key: "direction",
                  label: "Type",
                  nowrap: true,
                  render: (value) => (
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        value === "IN"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-rose-200 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {value === "IN" ? (
                        <ArrowDownLeft size={11} />
                      ) : (
                        <ArrowUpRight size={11} />
                      )}

                      {value}
                    </span>
                  ),
                },

                {
                  key: "signed_quantity",
                  label: "Qty",
                  align: "right",
                  render: (value) => (
                    <b
                      className={`font-extrabold ${
                        Number(value) < 0
                          ? "text-rose-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {fmt(value)}
                    </b>
                  ),
                },

                {
                  key: "source",
                  label: "Source",
                  nowrap: true,
                  render: (value) => (
                    <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {value}
                    </span>
                  ),
                },

                {
                  key: "party_name",
                  label: "Party / Dept",
                },

                {
                  key: "reference",
                  label: "Reference",
                },
              ]}
            />

            <PageControls
              page={page}
              setPage={setPage}
              count={count}
              pageSize={50}
              loading={loading}
            />
          </>
        )}
      </Panel>
    </>
  );
}
