import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Download, Search, PackageCheck, X } from "lucide-react";
import { getFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { fmt, exportRowsToCsv } from "../components/fgimsUtils";
import { PageTitle, Panel, Spinner, ErrorState, DataTable, btnPrimary, btnSecondary, inputClass, PageControls, StatusBadge } from "../components/FGIMSUI";

export default function SamplingPage() {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [productInput, setProductInput] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const PAGE_SIZE = 50;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getFGIMS("samplingReport", {
        page,
        page_size: PAGE_SIZE,
        search,
        product_search: productSearch,
      });
      setRows(rowsOf(response));
      setCount(Number(response?.count || 0));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page, search, productSearch]);

  useEffect(() => {
    load();
  }, [load]);

  const exportCsv = () => {
    exportRowsToCsv(
      ["Party", "Party ID", "Product", "Product ID", "Status"],
      rows.map((r) => [r.party_name, r.party_id, r.product_name, r.product_id, "SAMPLE AVAILABLE"]),
      `fg-ims-sampling-p${page}.csv`
    );
  };

  return (
    <>
      <PageTitle
        eyebrow="SAMPLING INTELLIGENCE"
        title="Sampling suggestions"
        subtitle="Mapped sampling products not yet dispatched to each party. Automatically clears once dispatched."
        actions={
          <>
            <button type="button" className={btnSecondary} onClick={load} disabled={loading}>
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" className={btnSecondary} onClick={exportCsv} disabled={!rows.length}>
              <Download size={13} /> Export CSV
            </button>
          </>
        }
      />

      <div className="mb-4 flex items-center gap-2 rounded border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs text-blue-900">
        <PackageCheck size={15} className="shrink-0 text-blue-600" />
        <span>
          <b>Sample candidates only:</b> A party-product row automatically disappears from this report once that product is dispatched to the party.
        </span>
      </div>

      <Panel
        title={`Pending party samples · ${fmt(count)}`}
        subtitle="Server-paginated · ADMIN views all parties; CRM views assigned parties"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearch(searchInput.trim());
            setProductSearch(productInput.trim());
          }}
          className="mb-3 flex flex-wrap items-center gap-2"
        >
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search party..."
              className={`${inputClass} pl-7`}
            />
          </div>
          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={productInput}
              onChange={(e) => setProductInput(e.target.value)}
              placeholder="Search sampling product..."
              className={`${inputClass} pl-7`}
            />
          </div>
          <button type="submit" className={btnPrimary}>
            <Search size={13} /> Search
          </button>
          {(search || productSearch) && (
            <button
              type="button"
              className={btnSecondary}
              onClick={() => {
                setSearchInput("");
                setProductInput("");
                setSearch("");
                setProductSearch("");
                setPage(1);
              }}
            >
              <X size={13} /> Clear
            </button>
          )}
        </form>

        {error ? (
          <ErrorState error={error} onRetry={load} />
        ) : loading ? (
          <Spinner label="Loading sampling suggestions..." />
        ) : (
          <>
            <DataTable
              compact
              rows={rows}
              empty="No pending sample suggestions. All mapped products have already been dispatched."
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
                  key: "product_name",
                  label: "Sampling Product",
                  render: (v) => <b className="font-semibold text-slate-800">{v}</b>,
                },
                {
                  key: "product_id",
                  label: "Product ID",
                  render: (v) => <span className="font-mono text-[11px] text-slate-500">#{v}</span>,
                  nowrap: true,
                },
                {
                  key: "status",
                  label: "Action",
                  nowrap: true,
                  render: () => <StatusBadge status="Sample Available" tone="info" />,
                },
              ]}
            />
            <PageControls page={page} setPage={setPage} count={count} pageSize={PAGE_SIZE} loading={loading} />
          </>
        )}
      </Panel>
    </>
  );
}
