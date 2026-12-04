import { ArrowDownRight, ArrowUpRight, CalendarDays, ChevronDown, CircleAlert, Download, Filter, RefreshCw } from "lucide-react";

export function PageHeading({ eyebrow = "BUSINESS INTELLIGENCE", title, description, actions }) {
  return <div className="enterprise-page-heading"><div><div className="enterprise-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="enterprise-heading-actions">{actions}</div></div>;
}
export function DateFilter({ value, onChange }) {
  return <label className="enterprise-date-filter"><CalendarDays size={16}/><select value={value} onChange={(e) => onChange(e.target.value)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">This year</option></select><ChevronDown size={14}/></label>;
}
export function MetricCard({ label, value, change, trend = "up", detail, icon: Icon, tone = "blue" }) {
  return <div className="enterprise-metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${tone}`}><Icon size={18}/></div></div><div className="metric-value">{value}</div><div className="metric-bottom"><span className={`metric-change ${trend}`}>{trend === "up" ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {change || "Live data"}</span><span>{detail}</span></div></div>;
}
export function Panel({ title, subtitle, action, children, className = "" }) {
  return <section className={`enterprise-panel ${className}`}><div className="enterprise-panel-head"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}
export function StatusPill({ status }) {
  const normalized = String(status || "Pending").toLowerCase();
  const type = normalized.includes("success") || normalized.includes("processed") || normalized.includes("active") ? "success" : normalized.includes("partial") || normalized.includes("warning") || normalized.includes("pending") ? "warning" : normalized.includes("fail") || normalized.includes("critical") || normalized.includes("error") ? "danger" : "neutral";
  return <span className={`enterprise-status ${type}`}><i/>{status || "Pending"}</span>;
}
export function EmptyState({ title = "No records to show", message = "Records will appear here once the connected data is available." }) { return <div className="enterprise-empty"><div><CircleAlert size={20}/></div><b>{title}</b><span>{message}</span></div>; }
export function DataNotice({ error, onRetry }) { if (!error) return null; return <div className="enterprise-data-notice"><CircleAlert size={18}/><div><b>Could not load live data</b><span>{error}</span></div>{onRetry && <button onClick={onRetry}><RefreshCw size={14}/> Retry</button>}</div>; }
export function Table({ columns, rows, empty = "No matching records found." }) {
  if (!rows?.length) return <EmptyState message={empty}/>;
  return <div className="enterprise-table-wrap"><table className="enterprise-table"><thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={row.id ?? row.source_entry_id ?? i}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—")}</td>)}</tr>)}</tbody></table></div>;
}
export function Toolbar({ children }) { return <div className="enterprise-toolbar">{children}</div>; }
export function FilterButton({ children = "Filters" }) { return <button className="enterprise-secondary-btn"><Filter size={15}/>{children}<ChevronDown size={14}/></button>; }
export function ExportButton() { return <button className="enterprise-secondary-btn" onClick={() => window.print()}><Download size={15}/>Export</button>; }
