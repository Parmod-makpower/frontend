import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, BarChart3, Bell, Boxes, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command, Download, FileClock, LayoutDashboard, LogOut, Menu, PackageCheck, Search, Settings2, Truck, Users, X, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ownerLinks = [
  { to: "/enterprise", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/enterprise/dispatches", label: "Dispatch register", icon: Truck },
  { to: "/enterprise/analytics", label: "Business analytics", icon: BarChart3 },
  { to: "/enterprise/parties", label: "Parties & SS", icon: Users },
  { to: "/enterprise/products", label: "Product performance", icon: Boxes },
  { to: "/enterprise/revisions", label: "Revision history", icon: FileClock },
  { to: "/enterprise/sync", label: "IMS synchronization", icon: Activity },
  { to: "/enterprise/alerts", label: "Business alerts", icon: Bell },
];
const crmLinks = [
  { to: "/enterprise", label: "My overview", icon: LayoutDashboard, end: true },
  { to: "/enterprise/dispatches", label: "My dispatches", icon: Truck },
  { to: "/enterprise/parties", label: "My parties", icon: Users },
  { to: "/enterprise/products", label: "Product performance", icon: Boxes },
  { to: "/enterprise/analytics", label: "My analytics", icon: BarChart3 },
];

export default function EnterpriseShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("makpower-enterprise-theme") || "dark"; }
    catch { return "dark"; }
  });
  useEffect(() => {
    try { localStorage.setItem("makpower-enterprise-theme", theme); } catch {}
  }, [theme]);
  const isCRM = user?.role?.toUpperCase() === "CRM";
  const links = isCRM ? crmLinks : ownerLinks;
  const title = useMemo(() => links.find((item) => item.to === location.pathname)?.label || "Enterprise workspace", [links, location.pathname]);
  const initials = (user?.name || user?.user_id || (isCRM ? "CRM" : "Owner")).slice(0, 2).toUpperCase();

  const sidebar = (
    <aside className={`enterprise-sidebar ${collapsed ? "is-collapsed" : ""}`}>
      <div className="enterprise-brand">
        <div className="enterprise-brand-mark"><Command size={19} /></div>
        {!collapsed && <div><strong>MAKPOWER</strong><span>ENTERPRISE IMS</span></div>}
        <button className="enterprise-icon-btn enterprise-collapse" onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar">{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
      </div>
      {!collapsed && <div className="enterprise-workspace"><span className="workspace-dot" /> LIVE WORKSPACE <span className="workspace-tag">{isCRM ? "CRM" : "OWNER"}</span></div>}
      <nav className="enterprise-nav">
        {!collapsed && <p className="enterprise-nav-label">WORKSPACE</p>}
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `enterprise-nav-link ${isActive ? "active" : ""}`} title={collapsed ? label : undefined}><Icon size={18} /><span>{label}</span>{label === "Business alerts" && !isCRM && <i className="nav-count">!</i>}</NavLink>)}
      </nav>
      <div className="enterprise-sidebar-bottom">
        {!collapsed && <div className="enterprise-help"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><span>Contact your system administrator.</span></div>}
        <button className="enterprise-nav-link logout-link" onClick={() => logout(() => navigate("/login"))}><LogOut size={18}/><span>Sign out</span></button>
      </div>
    </aside>
  );

  return <div className="enterprise-app" data-theme={theme}>
    <div className={`enterprise-desktop-sidebar ${mobileOpen ? "mobile-visible" : ""}`}>{sidebar}</div>
    {mobileOpen && <button className="enterprise-mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
    <div className={`enterprise-main ${collapsed ? "sidebar-small" : ""}`}>
      <header className="enterprise-topbar">
        <div className="enterprise-topbar-left"><button className="enterprise-icon-btn mobile-menu-btn" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div className="enterprise-breadcrumb"><span>Workspace</span><b>/</b><strong>{title}</strong></div></div>
        <div className="enterprise-topbar-right"><div className="enterprise-search"><Search size={16}/><input placeholder="Search this workspace" aria-label="Search"/><kbd>⌘ K</kbd></div><button className="enterprise-icon-btn theme-toggle" onClick={() => setTheme((v) => v === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="enterprise-icon-btn topbar-notification" aria-label="Notifications"><Bell size={18}/><i /></button><div className="enterprise-user"><div className="enterprise-avatar">{initials}</div><div><b>{user?.name || user?.user_id || (isCRM ? "CRM User" : "Administrator")}</b><span>{isCRM ? "CRM workspace" : "Owner access"}</span></div></div></div>
      </header>
      <main className="enterprise-content"><Outlet /></main>
      <footer className="enterprise-footer"><span>MAKPOWER ENTERPRISE</span><span>Operational intelligence · Secure workspace</span></footer>
    </div>
  </div>;
}
