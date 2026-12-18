
import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getFGIMS,
  refreshFGIMS,
  postFGIMS,
  rowsOf,
  errorMessage,
} from "../api/fgImsApi";

import { todayISO, fmt } from "../components/fgimsUtils";

import {
  PageTitle,
  Spinner,
  ErrorState,
  btnSecondary,
  PageControls,
} from "../components/FGIMSUI";

const PAGE_SIZE = 50;

const blankLine = () => ({
  key: `${Date.now()}-${Math.random()}`,
  product: null,
  query: "",
  options: [],
  quantity: "",
});

export default function InOutPage() {
  const [direction, setDirection] = useState("IN");
  const [date, setDate] = useState(todayISO());
  const [received, setReceived] = useState("");

  const [names, setNames] = useState([]);

  const [lines, setLines] = useState(
    Array.from({ length: 8 }, blankLine)
  );

  const [rows, setRows] = useState([]);

  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [activeDropdown, setActiveDropdown] = useState(null);

  const timers = useRef({});
  const latest = useRef({});

  // ------------------------------------------
  // LOAD DATA
  // ------------------------------------------

  const load = useCallback(async (pageNo = 1, force = false) => {
    if (!force) setLoading(true);
    setError("");

    try {
      const [nameRes, entryRes] = await Promise.all([
        (force ? refreshFGIMS : getFGIMS)("receivedFrom"),

        (force ? refreshFGIMS : getFGIMS)("inout", {
          page: pageNo,
          page_size: PAGE_SIZE,
        }),
      ]);

      setNames(rowsOf(nameRes));

      setRows(rowsOf(entryRes));

      setCount(Number(entryRes?.count || 0));

      setPage(Number(entryRes?.page || pageNo));

    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(1);
  }, [load]);

  useEffect(() => {
    const timer = window.setInterval(() => load(page, true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load, page]);

  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearTimeout);
    };
  }, []);

  // ------------------------------------------
  // UPDATE ITEM ROW
  // ------------------------------------------

  const updateLine = (key, patch) => {
    setLines((current) =>
      current.map((line) =>
        line.key === key
          ? { ...line, ...patch }
          : line
      )
    );
  };

  // ------------------------------------------
  // PRODUCT SEARCH
  // ------------------------------------------

  const searchProduct = (key, query) => {
    updateLine(key, {
      query,
      product: null,
      options: [],
    });

    latest.current[key] = query;

    clearTimeout(timers.current[key]);

    if (query.trim().length < 2) {
      setActiveDropdown(null);
      return;
    }

    setActiveDropdown(key);

    timers.current[key] = setTimeout(async () => {
      try {
        const res = await getFGIMS("inoutProducts", {
          search: query.trim(),
          page_size: 20,
        });

        if (latest.current[key] === query) {
          updateLine(key, {
            options: rowsOf(res),
          });
        }

      } catch (e) {
        if (latest.current[key] === query) {
          toast.error(errorMessage(e));
        }
      }
    }, 300);
  };

  // ------------------------------------------
  // SELECT PRODUCT
  // ------------------------------------------

  const selectProduct = (key, product) => {
    clearTimeout(timers.current[key]);

    latest.current[key] = product.product_name || "";

    updateLine(key, {
      product,
      query: product.product_name || product.name || "",
      options: [],
    });

    setActiveDropdown(null);
  };

  // ------------------------------------------
  // ADD RECEIVED FROM OPTION
  // ------------------------------------------

  const addReceived = async () => {
    const name = received.trim();

    if (!name) {
      return toast.error("Received From name enter karein.");
    }

    try {
      const saved = await postFGIMS("receivedFrom", {
        name,
      });

      setNames((current) =>
        current.some((x) => x.id === saved.id)
          ? current
          : [...current, saved].sort((a, b) =>
              a.name.localeCompare(b.name)
            )
      );

      setReceived(saved.name);

      toast.success(
        "Received From dropdown mein save ho gaya."
      );

    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  // ------------------------------------------
  // VALIDATION
  // ------------------------------------------

  const validLines = lines.filter(
    (line) =>
      line.product ||
      line.quantity ||
      line.query.trim()
  );

  const validItems = lines.filter(
    (line) =>
      line.product &&
      Number.isInteger(Number(line.quantity)) &&
      Number(line.quantity) > 0
  );

  const formReady =
    received.trim() &&
    validItems.length > 0 &&
    validItems.length === validLines.length;

  // ------------------------------------------
  // SUBMIT STOCK IN / OUT
  // ------------------------------------------

  const submit = async (event) => {
    event.preventDefault();

    const valid = validLines;

    if (!valid.length) {
      return toast.error(
        "Kam se kam ek product select karein."
      );
    }

    if (
      valid.some(
        (x) =>
          !x.product ||
          !Number.isInteger(Number(x.quantity)) ||
          Number(x.quantity) < 1
      )
    ) {
      return toast.error(
        "Har row mein product aur positive whole quantity honi chahiye."
      );
    }

    if (!received.trim()) {
      return toast.error(
        "Received From / Location enter karein."
      );
    }

    setSaving(true);

    try {
      await postFGIMS("inout", {
        transaction_date: date,
        direction,
        received_from: received.trim(),

        items: valid.map((x) => ({
          product:
            x.product.product_id || x.product.id,

          quantity: Number(x.quantity),
        })),
      });

      toast.success(
        `${valid.length} ${direction} entries save ho gayi. Main FG sheet sync status register mein dikhega.`
      );

      setLines(
        Array.from({ length: 8 }, blankLine)
      );

      setActiveDropdown(null);

      await load(1);

    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------------
  // REGISTER STATUS
  // ------------------------------------------

  const pages = Math.max(
    1,
    Math.ceil(count / PAGE_SIZE)
  );

  return (
    <>
      <PageTitle
        eyebrow="MAIN FG · MATERIAL MOVEMENT"
        title="Stock IN / OUT"
        subtitle="Record stock inward and outward entries and track Main FG sheet synchronization."
        actions={
          <button
            type="button"
            className={btnSecondary}
            onClick={() => load(page, true)}
            disabled={loading}
          >
            <RefreshCw
              size={13}
              className={
                loading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorState
            error={error}
            onRetry={() => load(page)}
          />
        </div>
      )}

      {/* ---------------------------------- */}
      {/* STOCK ENTRY FORM */}
      {/* ---------------------------------- */}

      <form
        onSubmit={submit}
        className="mb-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_350px]"
      >
        {/* LEFT : ITEM ENTRY SHEET */}

        <section className="min-w-0 overflow-visible rounded border border-slate-300 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-amber-300/80 px-3 py-2">

            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
              Stock Entry Sheet
            </span>

            <button
              type="button"
              onClick={() =>
                setLines((current) => [
                  ...current,
                  blankLine(),
                ])
              }
              className="inline-flex h-7 items-center gap-1 rounded border border-slate-700/20 bg-white px-2.5 text-[11px] font-bold text-slate-800 hover:bg-slate-50"
            >
              <Plus size={13} />
              Add Row
            </button>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[540px] border-collapse text-xs">

              <thead>
                <tr className="border-b border-slate-300 bg-amber-100/80 text-[11px] font-extrabold uppercase tracking-wide text-slate-800">

                  <th className="w-14 border-r border-slate-300 px-2 py-2 text-center">
                    Sno.
                  </th>

                  <th className="border-r border-slate-300 px-3 py-2 text-left">
                    Item Name
                  </th>

                  <th className="w-28 border-r border-slate-300 px-2 py-2 text-right">
                    Qty
                  </th>

                  <th className="w-32 border-r border-slate-300 px-2 py-2 text-right">
                    Available Stock
                  </th>

                  <th className="w-10 px-2 py-2" />

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">

                {lines.map((line, index) => {

                  const selectedName =
                    line.product?.product_name ||
                    line.product?.name ||
                    "";

                  return (
                    <tr
                      key={line.key}
                      className={
                        index % 2
                          ? "bg-amber-50/40"
                          : "bg-white"
                      }
                    >

                      {/* SERIAL NUMBER */}

                      <td className="border-r border-slate-200 px-2 py-1.5 text-center font-semibold text-slate-500">
                        {index + 1}
                      </td>

                      {/* PRODUCT SEARCH */}

                      <td className="relative border-r border-slate-200 px-2 py-1">

                        <div className="relative">

                          <Search
                            size={13}
                            className="absolute left-1 top-2 text-slate-400"
                          />

                          <input
                            value={
                              line.product
                                ? selectedName
                                : line.query
                            }
                            onFocus={() => {
                              if (
                                line.options.length > 0
                              ) {
                                setActiveDropdown(line.key);
                              }
                            }}
                            onChange={(e) =>
                              searchProduct(
                                line.key,
                                e.target.value
                              )
                            }
                            placeholder="Search item name / ID..."
                            className="h-7 w-full rounded border border-transparent bg-transparent pl-6 pr-1 text-xs font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                          />

                        </div>

                        {!line.product &&
                          activeDropdown === line.key &&
                          line.options.length > 0 && (

                            <div className="absolute left-0 top-full z-50 mt-1 max-h-52 w-full min-w-[260px] overflow-y-auto rounded border border-slate-300 bg-white shadow-xl">

                              {line.options.map((p) => (

                                <button
                                  type="button"
                                  key={p.product_id || p.id}
                                  onMouseDown={(e) =>
                                    e.preventDefault()
                                  }
                                  onClick={() =>
                                    selectProduct(
                                      line.key,
                                      p
                                    )
                                  }
                                  className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-blue-50"
                                >

                                  <span className="truncate font-semibold text-slate-800">
                                    {p.product_name || p.name}
                                  </span>

                                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                                    #{p.product_id || p.id}
                                  </span>

                                </button>

                              ))}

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
                          onChange={(e) =>
                            updateLine(line.key, {
                              quantity: e.target.value,
                            })
                          }
                          placeholder="0"
                          className="h-7 w-full rounded border border-slate-200 bg-white px-2 text-right text-xs font-extrabold tabular-nums text-slate-900 outline-none focus:border-blue-500"
                        />

                      </td>

                      {/* AVAILABLE STOCK */}

                      <td className="border-r border-slate-200 px-2.5 py-1.5 text-right font-bold tabular-nums text-slate-400">
                        —
                      </td>

                      {/* DELETE ROW */}

                      <td className="px-1.5 py-1 text-center">

                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLines((current) =>
                                current.filter(
                                  (x) =>
                                    x.key !== line.key
                                )
                              )
                            }
                            className="text-slate-400 hover:text-rose-600"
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">

            <span>
              Available Stock is intentionally blank for this phase.
            </span>

            <span className="font-bold text-slate-700">
              {validItems.length} valid line(s)
            </span>

          </div>

        </section>

        {/* RIGHT : ENTRY DETAILS */}

        <aside className="overflow-hidden rounded border border-slate-300 bg-white shadow-sm">

          {/* STATUS HEADER */}

          <div
            className={`flex items-center justify-between px-3 py-2 text-xs font-extrabold text-white ${
              direction === "IN"
                ? "bg-emerald-700"
                : "bg-rose-700"
            }`}
          >

            <span className="flex items-center gap-1.5">

              {formReady ? (
                <CheckCircle2 size={14} />
              ) : (
                <AlertCircle size={14} />
              )}

              {formReady
                ? `Ready (${validItems.length} items)`
                : "Enter Item & Qty"}

            </span>

            <span className="text-[10px] uppercase tracking-wider">
              {direction}
            </span>

          </div>

          {/* DETAILS TABLE */}

          <div className="divide-y divide-slate-200">

            {/* DATE */}

            <div className="grid grid-cols-[115px_1fr] items-center">

              <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                Date
              </div>

              <input
                type="date"
                required
                value={date}
                onChange={(e) =>
                  setDate(e.target.value)
                }
                className="h-8 w-full px-2.5 text-xs font-semibold text-slate-800 outline-none"
              />

            </div>

            {/* NATURE DROPDOWN */}

            <div className="grid grid-cols-[115px_1fr] items-center">

              <div className="border-r border-slate-300 bg-slate-50 px-2.5 py-2 text-[11px] font-extrabold text-slate-700">
                Nature
              </div>

              <select
                value={direction}
                onChange={(e) =>
                  setDirection(e.target.value)
                }
                className="h-8 w-full cursor-pointer bg-white px-2 text-xs font-bold text-slate-900 outline-none"
              >

                <option value="IN">
                  In
                </option>

                <option value="OUT">
                  Out
                </option>

              </select>

            </div>

            {/* RECEIVED FROM */}

            <div className="p-3">

              <label className="mb-1.5 block text-[11px] font-extrabold text-slate-700">

                Received From / Location

              </label>

              <input
                list="fgims-received-options"
                value={received}
                onChange={(e) =>
                  setReceived(e.target.value)
                }
                placeholder="Choose or type new name..."
                className="h-9 w-full rounded border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              />

              <datalist id="fgims-received-options">

                {names.map((x) => (
                  <option
                    key={x.id}
                    value={x.name}
                  />
                ))}

              </datalist>

              <button
                type="button"
                onClick={addReceived}
                className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1 rounded border border-blue-200 bg-blue-50 px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
              >

                <Plus size={12} />
                Save dropdown option

              </button>

              <p className="mt-1 text-[10px] text-slate-400">
                New name will remain available in the dropdown.
              </p>

            </div>

            {/* SHEET PREVIEW */}

            <div className="p-3">

              <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                Sheet Preview
              </div>

              <div className="grid grid-cols-2 gap-2">

                <div className="rounded border border-slate-200 bg-slate-50 p-2">

                  <div className="text-[9px] font-bold uppercase text-slate-400">
                    Date
                  </div>

                  <div className="mt-1 text-[11px] font-bold text-slate-800">
                    {date || "—"}
                  </div>

                </div>

                <div className="rounded border border-slate-200 bg-slate-50 p-2">

                  <div className="text-[9px] font-bold uppercase text-slate-400">
                    Quantity
                  </div>

                  <div className={`mt-1 text-[11px] font-bold ${
                    direction === "IN"
                      ? "text-emerald-700"
                      : "text-rose-700"
                  }`}>
                    {direction === "IN"
                      ? "Positive (+)"
                      : "Negative (-)"}
                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            disabled={saving || !formReady}
            className={`flex h-11 w-full items-center justify-center gap-2 px-3 text-sm font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
              direction === "IN"
                ? "bg-amber-500 hover:bg-amber-600"
                : "bg-rose-600 hover:bg-rose-700"
            }`}
          >

            <Save size={15} />

            {saving
              ? "Saving entries..."
              : `Submit ${direction} Entries`}

          </button>

        </aside>

      </form>

      {/* ---------------------------------- */}
      {/* IN / OUT REGISTER */}
      {/* ---------------------------------- */}

      <section className="overflow-hidden rounded border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-3">

          <div>

            <h2 className="text-sm font-extrabold text-slate-800">
              IN / OUT Register
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-500">
              {fmt(count)} entries · newest first
            </p>

          </div>

          <button
            type="button"
            onClick={() => load(page, true)}
            disabled={loading}
            className={btnSecondary}
          >

            <RefreshCw
              size={12}
              className={
                loading ? "animate-spin" : ""
              }
            />

            Refresh

          </button>

        </div>

        {loading ? (

          <Spinner label="Loading register..." />

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[760px] border-collapse text-left text-xs">

              <thead className="bg-slate-50 text-slate-600">

                <tr>

                  {[
                    "Date",
                    "Type",
                    "Item Name",
                    "Qty",
                    "Received From",
                    "Sheet Status",
                  ].map((x) => (

                    <th
                      key={x}
                      className="border-b border-slate-200 px-3 py-2.5 font-extrabold"
                    >
                      {x}
                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {rows.map((row) => (

                  <tr
                    key={row.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      {row.transaction_date}
                    </td>

                    <td className="px-3 py-2.5">

                      <span
                        className={`inline-flex rounded border px-2 py-1 text-[10px] font-extrabold ${
                          row.direction === "IN"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                      >
                        {row.direction}
                      </span>

                    </td>

                    <td className="px-3 py-2.5 font-semibold text-slate-800">
                      {row.product_name}
                    </td>

                    <td className="px-3 py-2.5 text-right font-extrabold tabular-nums text-slate-800">
                      {row.direction === "OUT" ? "-" : "+"}
                      {fmt(row.quantity)}
                    </td>

                    <td className="px-3 py-2.5 text-slate-600">
                      {row.received_from_name || "—"}
                    </td>

                    <td className="px-3 py-2.5">

                      {row.sheet_sync_error ? (

                        <span
                          title={row.sheet_sync_error}
                          className="font-bold text-rose-600"
                        >
                          Failed
                        </span>

                      ) : row.sheet_synced_at ? (

                        <span className="font-bold text-emerald-700">
                          Synced
                        </span>

                      ) : (

                        <span className="font-bold text-amber-600">
                          Pending
                        </span>

                      )}

                    </td>

                  </tr>

                ))}

                {!rows.length && (

                  <tr>

                    <td
                      colSpan={6}
                      className="p-8 text-center text-xs text-slate-400"
                    >
                      No IN / OUT entries yet.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

        <PageControls
          page={page}
          setPage={(value) =>
            load(
              typeof value === "function"
                ? value(page)
                : value
            )
          }
          count={count}
          pageSize={PAGE_SIZE}
          loading={loading}
        />

      </section>

    </>
  );
}
