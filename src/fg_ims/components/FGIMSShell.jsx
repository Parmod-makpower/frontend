import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { roleOf } from "./fgimsUtils";

const linkClass = ({ isActive }) =>
  `inline-flex h-8 items-center rounded border px-2.5 text-[11px] font-semibold transition ${
    isActive
      ? "border-blue-200 bg-blue-50 text-blue-700"
      : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
  }`;

export default function FGIMSShell() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f9] text-slate-800 antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
          <div className="text-xs font-extrabold tracking-widest text-slate-700">MAKPOWER FG IMS</div>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink end to="/fg-ims" className={linkClass}>Overview</NavLink>
            <NavLink to="/fg-ims/dispatch" className={linkClass}>Dispatch</NavLink>
            <NavLink to="/fg-ims/dispatch-history" className={linkClass}>Dispatch Register</NavLink>
            <NavLink to="/fg-ims/ledger" className={linkClass}>IN / OUT</NavLink>
            <NavLink to="/fg-ims/timeline" className={linkClass}>Timeline</NavLink>
            <NavLink to="/fg-ims/sampling" className={linkClass}>Sampling</NavLink>
            {admin && <NavLink to="/fg-ims/settings" className={linkClass}>Settings</NavLink>}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-4 sm:px-5 sm:py-5">
        <Outlet />
      </main>
      <footer className="flex h-9 items-center justify-between border-t border-slate-200 bg-white px-4 text-[10px] text-slate-400 sm:px-5">
        <span className="font-extrabold tracking-widest text-slate-500">MAKPOWER FG IMS</span>
        <span>Dispatch &amp; IN / OUT Control</span>
      </footer>
    </div>
  );
}
