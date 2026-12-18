import React, { useMemo } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  ChartNoAxesCombined,
  PackageSearch,
  PackageX,
  ShoppingCart,
  ArrowLeft,
  Activity,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { canDispatch, canReport, roleOf } from "./fgimsUtils";

const NAV_ITEMS = [
  { to: "/fg-ims", label: "Overview", icon: LayoutDashboard, end: true, show: () => true },
  { to: "/fg-ims/dispatch", label: "Dispatch Orders", icon: Truck, show: canDispatch },
  { to: "/fg-ims/timeline", label: "Dispatch Timeline", icon: Activity, show: (u) => ["ADMIN", "CRM", "DIS"].includes(roleOf(u)) },
  { to: "/fg-ims/not-in-stock", label: "Not In Stock", icon: PackageX, show: (u) => ["ADMIN", "CRM"].includes(roleOf(u)) },
  { to: "/fg-ims/orders", label: "CRM Orders", icon: ShoppingCart, show: (u) => ["ADMIN", "CRM"].includes(roleOf(u)) },
  {
    to: "/fg-ims/dispatch-history",
    label: "Dispatch Register",
    icon: ClipboardList,
    show: (u) => ["ADMIN", "CRM", "DIS", "AC", "PUR", "RW", "REJ"].includes(roleOf(u)),
  },
  {
    to: "/fg-ims/ledger",
    label: "IN / OUT",
    icon: ClipboardList,
    show: (u) => ["ADMIN", "DIS", "AC", "PUR", "RW", "REJ", "CRM"].includes(roleOf(u)),
  },
  { to: "/fg-ims/reports", label: "Analytics & Reports", icon: ChartNoAxesCombined, show: canReport },
  { to: "/fg-ims/sampling", label: "Sampling Report", icon: PackageSearch, show: canReport },
];

export default function FGIMSShell() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const visibleItems = useMemo(() => NAV_ITEMS.filter((item) => item.show(user)), [user]);

  const activeItem = useMemo(() => {
    return (
      visibleItems.find((x) => (x.end ? location.pathname === x.to : location.pathname.startsWith(x.to))) || {
        label: "Overview",
      }
    );
  }, [visibleItems, location.pathname]);

  const role = roleOf(user) || "USER";
  const displayName = user?.name || user?.username || user?.user_id || role;
  const initials = String(displayName).slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800 antialiased flex flex-col">
      {/* Sticky Top Header + Navigation Tabs */}
      
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {/* Top Row: Brand, Active Breadcrumb, Back Button & User Chip */}
        <div className="mx-auto flex h-12 max-w-[1600px] items-center justify-between px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-7 w-7 shrink-0 place-items-center rounded bg-blue-600 text-[11px] font-black tracking-tighter text-white">
              FG
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold tracking-wide text-slate-900">MAKPOWER</span>
              <span className="text-slate-300">/</span>
              <strong className="truncate font-bold text-blue-700">{activeItem.label}</strong>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              LIVE
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/more")}
              className="inline-flex h-7 items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft size={12} /> Main Menu
            </button>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2.5">
              <div className="grid h-7 w-7 place-items-center rounded bg-blue-50 text-[10px] font-extrabold text-blue-700 border border-blue-200/70">
                {initials}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="max-w-[130px] truncate text-[11px] font-bold text-slate-800">{displayName}</div>
                <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">{role} ACCESS</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Top Navigation Tabs (Both Desktop & Mobile) */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <nav className="mx-auto flex max-w-[1600px] items-center gap-1 overflow-x-auto px-3 py-1.5 sm:px-5 no-scrollbar">
            {visibleItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={13} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-4 sm:px-5 sm:py-5">
        <Outlet />
      </main>

      {/* Compact Footer */}
      <footer className="flex h-9 items-center justify-between border-t border-slate-200 bg-white px-4 text-[10px] text-slate-400 sm:px-5">
        <span className="font-extrabold tracking-widest text-slate-500">MAKPOWER FG IMS</span>
        <span>Dispatch &amp; IN / OUT Control</span>
      </footer>
    </div>
  );
}