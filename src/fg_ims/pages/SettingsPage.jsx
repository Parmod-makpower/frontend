import React, { useState } from "react";
import { Activity, Calculator, RefreshCw, ShieldCheck, Settings2 } from "lucide-react";
import toast from "react-hot-toast";
import { postFGIMS, errorMessage } from "../api/fgImsApi";
import { roleOf } from "../components/fgimsUtils";
import { useAuth } from "../../context/AuthContext";
import { PageTitle, Panel, btnPrimary, btnSecondary } from "../components/FGIMSUI";

export default function SettingsPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const [working, setWorking] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const refreshBalances = async () => {
    if (!window.confirm(
      "Refresh CRM balances now?\n\nBalances will be rebuilt from CRM order quantity and Software-origin dispatch entries only. Legacy Google Sheet dispatches will not be subtracted again."
    )) return;

    setWorking(true);
    setLastResult(null);
    try {
      const result = await postFGIMS("refreshBalances", {});
      setLastResult(result);
      toast.success(`Balance refresh completed. ${Number(result.processed_items || 0).toLocaleString("en-IN")} order items checked.`);
    } catch (error) {
      toast.error(errorMessage(error), { duration: 8000 });
    } finally {
      setWorking(false);
    }
  };

  if (!admin) {
    return <Panel title="Access Restricted"><p className="text-xs text-slate-600">Only ADMIN can access FG IMS settings.</p></Panel>;
  }

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="ADMIN CONTROL CENTER"
        title="FG IMS Settings"
        subtitle="Administrative tools and system maintenance."
        actions={<span className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700"><ShieldCheck size={13}/> ADMIN ACCESS</span>}
      />

      <Panel title="Balance Maintenance" subtitle="Rebuild CRM order-item balances when a balance appears incorrect.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded border border-blue-100 bg-blue-50 text-blue-700">
              <Calculator size={19}/>
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Refresh CRM Balances</h3>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                Recalculates each CRM order item's balance using its ordered quantity and linked Software dispatch entries. Legacy Google Sheet dispatches are kept for reporting and are not subtracted again.
              </p>
            </div>
          </div>
          <button type="button" className={btnPrimary} onClick={refreshBalances} disabled={working}>
            {working ? <><RefreshCw size={14} className="animate-spin"/> Refreshing...</> : <><RefreshCw size={14}/> Refresh Balances</>}
          </button>
        </div>
        {lastResult && (
          <div className="mt-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
            <div className="flex items-center gap-2 font-bold"><Activity size={14}/> Balance refresh completed</div>
            <p className="mt-1">{Number(lastResult.processed_items || 0).toLocaleString("en-IN")} CRM order items processed.</p>
          </div>
        )}
      </Panel>

      <Panel title="Future Settings" subtitle="This page is the central place for upcoming FG IMS controls.">
        <div className="flex items-start gap-3 rounded border border-dashed border-slate-300 bg-slate-50/70 p-3">
          <Settings2 size={18} className="mt-0.5 text-slate-500"/>
          <div>
            <p className="text-xs font-bold text-slate-700">More administrative options can be added here.</p>
            <p className="mt-1 text-[11px] text-slate-500">The current page contains only the balance maintenance action. No inactive switches or settings are exposed.</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
