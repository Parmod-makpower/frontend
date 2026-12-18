import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Download, Search, X, Boxes, Users, PackageCheck } from "lucide-react";
import { getFGIMS, refreshFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { daysAgoISO, todayISO, fmt, dateLabel, exportRowsToCsv } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, DateRange, btnSecondary, inputClass, Metric } from "../components/FGIMSUI";
import { HorizontalBars } from "../components/Charts";
import toast from "react-hot-toast";

export default function ReportsPage() {
  const [period, setPeriod] = useState("last_30_days");
  const [from, setFrom] = useState(daysAgoISO(29));
  const [to, setTo] = useState(todayISO());
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [parties, setParties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (force = false) => {
    if (!force) setLoading(true);
    setError("");
    try {
      const [p, q] = await Promise.all([
        (force ? refreshFGIMS : getFGIMS)("products", { from_date: from, to_date: to }),
        (force ? refreshFGIMS : getFGIMS)("parties", { from_date: from, to_date: to }),
      ]);
      setProducts(rowsOf(p));
      setParties(rowsOf(q));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => load(true), 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [load]);

  const term = search.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!term) return products;
    return products.filter(
      (x) =>
        String(x.product__product_name || x.product_name || "").toLowerCase().includes(term) ||
        String(x.product_id || "").includes(term)
    );
  }, [products, term]);

  const filteredParties = useMemo(() => {
    if (!term) return parties;
    return parties.filter(
      (x) =>
        String(x.party_name || "").toLowerCase().includes(term) ||
        String(x.party_id || "").toLowerCase().includes(term)
    );
  }, [parties, term]);

  const totalDispatchedUnits = useMemo(
    () => products.reduce((sum, x) => sum + Number(x.dispatch_quantity || 0), 0),
    [products]
  );

  const exportProductsCsv = () => {
    exportRowsToCsv(
      ["Product ID", "Product", "Dispatch Quantity", "Entries", "Parties", "Last Dispatch"],
      filteredProducts.map((x) => [
        x.product_id,
        x.product__product_name || x.product_name,
        x.dispatch_quantity,
        x.dispatch_entries,
        x.party_count,
        x.last_dispatch,
      ]),
      `fg-ims-product-report-${from}-to-${to}.csv`
    );
    toast.success("Product report exported");
  };

  const exportPartiesCsv = () => {
    exportRowsToCsv(
      ["Party", "Party ID", "Dispatch Quantity", "Entries", "Orders", "Products", "Last Dispatch"],
      filteredParties.map((x) => [
        x.party_name,
        x.party_id,
        x.dispatch_quantity,
        x.dispatch_entries,
        x.order_count,
        x.product_count,
        x.last_dispatch,
      ]),
      `fg-ims-party-report-${from}-to-${to}.csv`
    );
    toast.success("Party report exported");
  };

  return (
    <>
      <PageTitle
        eyebrow="BUSINESS ANALYTICS & REPORTING"
        title="Analytics & reports"
        subtitle="Compare product velocity and party dispatch performance across custom date ranges."
        actions={
          <>
            <select value={period} onChange={(e) => {
              const value = e.target.value;
              setPeriod(value);
              const today = todayISO();
              if (value === "today") { setFrom(today); setTo(today); }
              else if (value === "yesterday") { setFrom(daysAgoISO(1)); setTo(daysAgoISO(1)); }
              else if (value === "last_7_days") { setFrom(daysAgoISO(6)); setTo(today); }
              else if (value === "last_30_days") { setFrom(daysAgoISO(29)); setTo(today); }
            }} className={inputClass}>
              <option value="today">Today</option><option value="yesterday">Yesterday</option><option value="last_7_days">Last 7 Days</option><option value="last_30_days">Last 30 Days</option><option value="custom">Custom</option>
            </select>
            {period === "custom" && <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} /> }
            <button type="button" className={btnSecondary} onClick={() => load(true)} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" className={btnSecondary} onClick={exportProductsCsv} disabled={!filteredProducts.length}>
              <Download size={13} /> Export CSV
            </button>
          </>
        }
      />

      {/* Search + Summary Bar */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Total dispatched units" value={fmt(totalDispatchedUnits)} note="Across selected period" icon={PackageCheck} tone="blue" />
        <Metric label="Active products" value={fmt(products.length)} note="Products with dispatch activity" icon={Boxes} tone="orange" />
        <Metric label="Active parties" value={fmt(parties.length)} note="Parties served in period" icon={Users} tone="green" />
      </div>

      <div className="mb-4 flex items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2">
        <div className="relative flex-1 max-w-md">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter both product and party tables instantly..."
            className={`${inputClass} pl-7 pr-7`}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <span className="text-[11px] text-slate-400">
          Showing {fmt(filteredProducts.length)} products &amp; {fmt(filteredParties.length)} parties
        </span>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorState error={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <Spinner label="Generating analytics reports..." />
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel title="Product dispatch ranking" subtitle="Top 10 products by units dispatched">
              <HorizontalBars
                rows={filteredProducts}
                labelKey="product__product_name"
                valueKey="dispatch_quantity"
                secondaryKey="party_count"
                secondaryLabel="parties"
                limit={10}
                tone="blue"
              />
            </Panel>
            <Panel title="Party dispatch ranking" subtitle="Top 10 parties by units dispatched">
              <HorizontalBars
                rows={filteredParties}
                labelKey="party_name"
                valueKey="dispatch_quantity"
                secondaryKey="order_count"
                secondaryLabel="orders"
                limit={10}
                tone="orange"
              />
            </Panel>
          </div>

          <div className="mt-4">
            <Panel
              title={`Product dispatch report · ${fmt(filteredProducts.length)}`}
              subtitle="Detailed breakdown per product"
              action={
                <button type="button" className={btnSecondary} onClick={exportProductsCsv} disabled={!filteredProducts.length}>
                  <Download size={12} /> Export Products
                </button>
              }
            >
              <DataTable
                compact
                rows={filteredProducts}
                empty="No product dispatch data for this period"
                columns={[
                  {
                    key: "product_id",
                    label: "ID",
                    render: (v) => <span className="font-mono text-[11px] text-slate-500">#{v}</span>,
                    nowrap: true,
                  },
                  {
                    key: "product__product_name",
                    label: "Product Name",
                    render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                  },
                  {
                    key: "dispatch_quantity",
                    label: "Dispatch Qty",
                    align: "right",
                    render: (v) => <b className="font-extrabold text-blue-700">{fmt(v)}</b>,
                  },
                  { key: "dispatch_entries", label: "Entries", align: "right", render: fmt },
                  { key: "party_count", label: "Parties", align: "right", render: fmt },
                  { key: "last_dispatch", label: "Last Dispatch", render: dateLabel, nowrap: true },
                ]}
              />
            </Panel>
          </div>

          <div className="mt-4">
            <Panel
              title={`Party dispatch report · ${fmt(filteredParties.length)}`}
              subtitle="Detailed breakdown per party"
              action={
                <button type="button" className={btnSecondary} onClick={exportPartiesCsv} disabled={!filteredParties.length}>
                  <Download size={12} /> Export Parties
                </button>
              }
            >
              <DataTable
                compact
                rows={filteredParties}
                empty="No party dispatch data for this period"
                columns={[
                  {
                    key: "party_name",
                    label: "Party Name",
                    render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                  },
                  {
                    key: "party_id",
                    label: "Party ID",
                    render: (v) => <span className="font-mono text-[11px] text-slate-500">{v || "—"}</span>,
                    nowrap: true,
                  },
                  {
                    key: "dispatch_quantity",
                    label: "Dispatch Qty",
                    align: "right",
                    render: (v) => <b className="font-extrabold text-orange-700">{fmt(v)}</b>,
                  },
                  { key: "dispatch_entries", label: "Entries", align: "right", render: fmt },
                  { key: "order_count", label: "Orders", align: "right", render: fmt },
                  { key: "product_count", label: "Products", align: "right", render: fmt },
                  { key: "last_dispatch", label: "Last Dispatch", render: dateLabel, nowrap: true },
                ]}
              />
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
