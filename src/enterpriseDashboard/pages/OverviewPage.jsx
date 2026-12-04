import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, Boxes, CircleAlert, PackageCheck, RefreshCw, Truck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getEnterpriseData } from "../services/enterpriseApi";
import { DateFilter, DataNotice, MetricCard, PageHeading, Panel, StatusPill, Table } from "../components/UI";

const number = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const dateLabel = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString();
};

function ActivityChart({ rows }) {
  const data = (rows || []).slice(-14);
  const max = Math.max(1, ...data.map(x => Number(x.dispatch_quantity ?? x.value ?? 0)));
  if (!data.length) return <div className="ed-chart-empty">No daily activity returned for this period.</div>;
  return <div className="ed-chart-scroll"><div className="ed-bars">
    {data.map((x, i) => {
      const value = Number(x.dispatch_quantity ?? x.value ?? 0);
      const height = Math.max(value > 0 ? 3 : 0, value / max * 100);
      return <div className="ed-bar-col" key={`${x.date || x.label || i}-${i}`} title={`${x.date || x.label || ""}: ${number(value)}`}>
        <b>{value ? number(value) : ""}</b><div className="ed-bar-track"><i style={{height: `${height}%`}} /></div>
        <span>{x.label || (x.date ? new Date(x.date).toLocaleDateString("en-IN",{day:"2-digit",month:"short"}) : `Day ${i+1}`)}</span>
      </div>;
    })}
  </div></div>;
}

export default function OverviewPage({ isCRM = false }) {
  const [period, setPeriod] = useState("30");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const overviewResult = await getEnterpriseData("overview", { days: period });
      setData(overviewResult || {});
    } catch (e) {
      setData(null);
      setError(e?.response?.data?.detail || e?.response?.data?.message || e.message || "Could not load Enterprise dashboard.");
    } finally { setLoading(false); }
  }, [period]);

  useEffect(() => { load(); }, [load]);
  const d = data || {};
  const dispatchRows = Array.isArray(d.recent_dispatches) ? d.recent_dispatches : [];
  const trend = useMemo(
    () => (Array.isArray(d.dispatch_trend) ? d.dispatch_trend : []).slice(-14),
    [d.dispatch_trend]
  );

  return <>
    <PageHeading eyebrow={isCRM ? "YOUR BUSINESS AT A GLANCE" : "ENTERPRISE OVERVIEW"} title={isCRM ? "My business overview" : "Business overview"} description={isCRM ? "Your assigned dispatch and party performance." : "Dispatch operations, order movement and IMS health in one place."} actions={<><DateFilter value={period} onChange={setPeriod}/><button className="enterprise-primary-btn" onClick={load} disabled={loading}><RefreshCw size={15}/>{loading ? "Loading…" : "Refresh"}</button></>}/>
    {error && <DataNotice error={error} onRetry={load}/>}
    <div className="enterprise-metric-grid">
      <MetricCard label={isCRM ? "My dispatch entries" : "Dispatch entries"} value={loading ? "…" : number(d.total_dispatch ?? d.dispatch_count)} change="Selected period" detail="Dispatch records" icon={Truck} tone="blue"/>
      <MetricCard label="Dispatch quantity" value={loading ? "…" : number(d.dispatch_quantity ?? d.total_dispatch_quantity)} change="IMS records" detail="Units dispatched" icon={PackageCheck} tone="violet"/>
      <MetricCard label="CRM order quantity" value={loading ? "…" : number(d.order_quantity ?? d.total_order_quantity)} change="CRM source" detail="Original order units" icon={Boxes} tone="amber"/>
      <MetricCard label={isCRM ? "My parties" : "Active parties"} value={loading ? "…" : number(d.active_parties ?? d.party_count)} change="Assigned scope" detail="Party relationships" icon={Users} tone="green"/>
    </div>
    <div className="enterprise-overview-grid">
      <Panel title="Dispatch activity" subtitle={`Daily dispatch movement · last ${period} days`} action={<span className="enterprise-chart-legend"><i/> Quantity</span>}>
        <ActivityChart rows={trend}/>
      </Panel>
      <Panel title="IMS connection" subtitle="Google Sheets synchronization">
        <div className="sync-status-card"><div className="sync-status-icon"><Activity size={21}/></div><div><span>LAST SYNC STATUS</span><b><StatusPill status={d.sync_status || "Not available"}/></b></div></div>
        <div className="sync-detail-row"><span>Last successful sync</span><b>{dateLabel(d.last_synced_at)}</b></div>
        <div className="sync-detail-row"><span>Dispatch records</span><b>{number(d.total_dispatch ?? d.dispatch_count)}</b></div>
        {!isCRM && <Link className="enterprise-inline-link" to="/enterprise/sync">Synchronization history <ArrowRight size={14}/></Link>}
      </Panel>
    </div>
    <Panel title={isCRM ? "My recent dispatches" : "Latest dispatch entries"} subtitle="Recent records returned by the server" action={<Link className="enterprise-inline-link" to="/enterprise/dispatches">View register <ArrowRight size={14}/></Link>}>
      <Table columns={[{key:"dispatch_date",label:"DATE",render:v=>v?new Date(v).toLocaleDateString():"—"},{key:"crm_order_id",label:"CRM ORDER"},{key:"crm_order_item_id",label:"ITEM ID"},{key:"party_name",label:"PARTY"},{key:"product_name",label:"PRODUCT"},{key:"dispatch_quantity",label:"DISPATCH QTY",render:v=><b>{number(v)}</b>}]} rows={dispatchRows} empty={loading?"Loading recent dispatches…":"No recent dispatch records returned."}/>
    </Panel>
    <div className="enterprise-bottom-note"><CircleAlert size={15}/> CRM order quantity and dispatch quantity are independent measures; they are not treated as a mismatch.</div>
  </>;
}
