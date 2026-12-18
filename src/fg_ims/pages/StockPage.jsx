import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, Boxes, AlertTriangle, PackageX, X } from "lucide-react";
import { getFGIMS, refreshFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { fmt, dateLabel, daysAgoISO, todayISO } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, inputClass, selectClass, btnPrimary, btnSecondary, PageControls, StatusBadge } from "../components/FGIMSUI";

export default function StockPage() {
  const [tab, setTab] = useState("balances");
  const [locations, setLocations] = useState([]);
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [location, setLocation] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [negative, setNegative] = useState(false);
  const [period, setPeriod] = useState("last_30_days");
  const [from, setFrom] = useState(daysAgoISO(29));
  const [to, setTo] = useState(todayISO());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const PAGE_SIZE = 50;

  useEffect(() => {
    getFGIMS("locations")
      .then((r) => setLocations(rowsOf(r)))
      .catch(() => {});
  }, []);

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    setError("");
    try {
      const params =
        tab === "balances"
          ? {
              page,
              page_size: PAGE_SIZE,
              ...(location ? { location } : {}),
              ...(search ? { search } : {}),
              ...(negative ? { negative: "true" } : {}),
            }
          : {
              page,
              page_size: PAGE_SIZE,
              ...(period === "custom" ? { from_date: from, to_date: to } : { period }),
              ...(search ? { search } : {}),
            };
      const response = await (force ? refreshFGIMS : getFGIMS)(tab === "balances" ? "balances" : "stockHealth", params);
      setRows(rowsOf(response));
      setCount(Number(response?.count || 0));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [tab, page, location, search, negative, period]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  const applySearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <>
      <PageTitle
        eyebrow="INVENTORY BALANCES"
        title="Stock control"
        subtitle="Location-wise available stock balances and real-time zero / negative stock alerts."
        actions={
          <>
            <div className="inline-flex h-8 items-center rounded border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => {
                  setTab("balances");
                  setPage(1);
                }}
                className={`inline-flex h-full items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-bold transition ${
                  tab === "balances" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Boxes size={13} /> Stock balances
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("health");
                  setPage(1);
                }}
                className={`inline-flex h-full items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-bold transition ${
                  tab === "health" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <PackageX size={13} /> Not in stock
              </button>
            </div>
            <button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </>
        }
      />

      <Panel
        title={tab === "balances" ? `Stock balance register · ${fmt(count)}` : `Not-in-stock watch · ${fmt(count)}`}
        subtitle={
          tab === "balances"
            ? "Filter by product name, location, or negative balances"
            : "Products with zero or negative combined stock across all active locations"
        }
      >
        <form onSubmit={applySearch} className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[210px] flex-1 max-w-sm">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search product name..."
              className={`${inputClass} pl-7 pr-7`}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {tab === "balances" ? (
            <>
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                className={`${selectClass} w-auto min-w-[165px]`}
              >
                <option value="">All locations</option>
                {locations.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-slate-50/70 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={negative}
                  onChange={(e) => {
                    setNegative(e.target.checked);
                    setPage(1);
                  }}
                  className="accent-blue-600"
                />
                <span>Only negative balances</span>
              </label>
            </>
          ) : (
            <select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setPage(1);
              }}
              className={`${selectClass} w-auto min-w-[150px]`}
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="custom">Custom</option>
            </select>
          )}
          {tab === "health" && period === "custom" && <>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} w-auto`} />
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} w-auto`} />
          </>}

          <button type="submit" className={btnPrimary}>
            <Search size={13} /> Search
          </button>
        </form>

        {tab === "health" && (
          <div className="mb-3 flex items-center gap-2 rounded border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-800">
            <AlertTriangle size={14} className="shrink-0 text-amber-600" />
            <span>
              Current stock status is computed across all active stock balances. Selected period only affects dispatch context columns.
            </span>
          </div>
        )}

        {error ? (
          <ErrorState error={error} onRetry={load} />
        ) : loading ? (
          <Spinner label="Loading stock register..." />
        ) : (
          <>
            <DataTable
              compact
              rows={rows}
              empty={tab === "balances" ? "No stock balances match your filter" : "No zero or negative stock products found"}
              columns={
                tab === "balances"
                  ? [
                      {
                        key: "product_id",
                        label: "Product ID",
                        render: (v) => <span className="font-mono text-[11px] text-slate-500">#{v}</span>,
                        nowrap: true,
                      },
                      {
                        key: "product_name",
                        label: "Product Name",
                        render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                      },
                      { key: "location_name", label: "Location", nowrap: true },
                      {
                        key: "quantity",
                        label: "Available Qty",
                        align: "right",
                        render: (v) => {
                          const n = Number(v || 0);
                          return (
                            <b
                              className={`font-extrabold ${
                                n < 0 ? "text-rose-600" : n === 0 ? "text-amber-700" : "text-slate-900"
                              }`}
                            >
                              {fmt(n)}
                            </b>
                          );
                        },
                      },
                      {
                        key: "updated_at",
                        label: "Last Updated",
                        nowrap: true,
                        render: (v) => (
                          <span className="text-[11px] text-slate-500">
                            {v ? new Date(v).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}
                          </span>
                        ),
                      },
                    ]
                  : [
                      {
                        key: "product_id",
                        label: "ID",
                        render: (v) => <span className="font-mono text-[11px] text-slate-500">#{v}</span>,
                        nowrap: true,
                      },
                      {
                        key: "product_name",
                        label: "Product Name",
                        render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                      },
                      {
                        key: "total_stock",
                        label: "Total Stock",
                        align: "right",
                        render: (v) => <b className="font-extrabold text-rose-700">{fmt(v)}</b>,
                      },
                      {
                        key: "status",
                        label: "Status",
                        nowrap: true,
                        render: (v) => <StatusBadge status={v} tone={v === "NEGATIVE" ? "danger" : "warning"} />,
                      },
                      { key: "dispatched_quantity", label: "Period Dispatch", align: "right", render: fmt },
                      { key: "parties", label: "Parties", align: "right", render: fmt },
                      {
                        key: "party_breakdown",
                        label: "Top Parties in Period",
                        render: (v) => (
                          <div className="min-w-[165px] space-y-0.5">
                            {(v || []).slice(0, 3).map((x, i) => (
                              <div key={i} className="flex justify-between gap-2 text-[11px]">
                                <span className="max-w-[130px] truncate text-slate-600">{x.party_name}</span>
                                <b className="font-semibold text-slate-800 tabular-nums">{fmt(x.quantity)}</b>
                              </div>
                            ))}
                          </div>
                        ),
                      },
                      { key: "last_dispatch", label: "Last Dispatch", render: dateLabel, nowrap: true },
                    ]
              }
            />
            <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
          </>
        )}
      </Panel>
    </>
  );
}
