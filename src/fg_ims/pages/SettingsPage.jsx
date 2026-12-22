import React, { useEffect, useState } from "react";
import {
  Activity, Calculator, RefreshCw, ShieldCheck, Settings2,
  CheckCircle2, AlertTriangle, RotateCcw, Clock3,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  postFGIMS, errorMessage, refreshFGIMS, retryFGIMSBalanceRefresh,
} from "../api/fgImsApi";
import { roleOf } from "../components/fgimsUtils";
import { useAuth } from "../../context/AuthContext";
import { PageTitle, Panel, btnPrimary, btnSecondary } from "../components/FGIMSUI";

const ACTIVE = ["PENDING", "RUNNING"];

const phaseLabel = (phase) => ({
  BALANCES: "Recalculating CRM item balances",
  INBOX_CLEANUP: "Synchronizing dispatch inbox",
  INBOX_CREATE: "Updating pending dispatch orders",
  COMPLETED: "Completed",
}[phase] || "Preparing refresh");

const number = (value) => Number(value || 0).toLocaleString("en-IN");

export default function SettingsPage() {
  const { user } = useAuth();
  const admin = roleOf(user) === "ADMIN" || !!user?.is_superuser;
  const [job, setJob] = useState(null);
  const [working, setWorking] = useState(false);
  const [retrying, setRetrying] = useState(false);

  // Load the most recent job when the Settings page opens.
  useEffect(() => {
    let cancelled = false;
    refreshFGIMS("refreshBalances")
      .then((result) => {
        if (!cancelled) setJob(result?.job || null);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Poll only while a job is pending/running. The backend stores every batch
  // checkpoint, so refreshing the page does not lose progress.
  useEffect(() => {
    if (!job || !ACTIVE.includes(job.status)) return undefined;

    let cancelled = false;
    let timer;

    const poll = async () => {
      try {
        const result = await refreshFGIMS("refreshBalances");
        if (cancelled) return;
        const latest = result?.job || null;
        setJob(latest);
        if (latest && ACTIVE.includes(latest.status)) {
          timer = window.setTimeout(poll, 2500);
        }
      } catch {
        if (!cancelled) timer = window.setTimeout(poll, 5000);
      }
    };

    timer = window.setTimeout(poll, 1200);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [job?.id, job?.status]);

  const refreshBalances = async () => {
    if (!window.confirm(
      "Start CRM balance refresh?\n\nBalances will be rebuilt from CRM order quantity and Software-origin dispatch entries only. Legacy Google Sheet dispatches will not be subtracted again. The process will continue in the background."
    )) return;

    setWorking(true);
    try {
      const result = await postFGIMS("refreshBalances", {});
      setJob(result?.job || null);
      toast.success(result?.created
        ? "Balance refresh queued. Processing will continue in the background."
        : "A balance refresh is already active.");
    } catch (error) {
      toast.error(errorMessage(error), { duration: 8000 });
    } finally {
      setWorking(false);
    }
  };

  const retryBalances = async () => {
    if (!job?.id) return;
    setRetrying(true);
    try {
      const result = await retryFGIMSBalanceRefresh(job.id);
      setJob(result?.job || null);
      toast.success("Refresh resumed from the last saved checkpoint.");
    } catch (error) {
      toast.error(errorMessage(error), { duration: 8000 });
    } finally {
      setRetrying(false);
    }
  };

  if (!admin) {
    return <Panel title="Access Restricted"><p className="text-xs text-slate-600">Only ADMIN can access FG IMS settings.</p></Panel>;
  }

  const active = !!job && ACTIVE.includes(job.status);
  const percent = Math.max(0, Math.min(100, Number(job?.progress_percent || 0)));
  const completed = job?.status === "COMPLETED";
  const failed = job?.status === "FAILED";

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="ADMIN CONTROL CENTER"
        title="FG IMS Settings"
        subtitle="Administrative tools and system maintenance."
        actions={<span className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700"><ShieldCheck size={13}/> ADMIN ACCESS</span>}
      />

      <Panel title="Balance Maintenance" subtitle="Rebuild CRM order-item balances safely in background batches.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded border border-blue-100 bg-blue-50 text-blue-700">
              <Calculator size={19}/>
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Refresh CRM Balances</h3>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                Recalculates each CRM order item's balance using its ordered quantity and linked Software dispatch entries. Legacy Google Sheet dispatches are kept for reporting and are not subtracted again. You can leave this page while processing continues.
              </p>
            </div>
          </div>
          <button type="button" className={btnPrimary} onClick={refreshBalances} disabled={working || active}>
            {working || active
              ? <><RefreshCw size={14} className="animate-spin"/> {active ? "Processing..." : "Starting..."}</>
              : <><RefreshCw size={14}/> Refresh Balances</>}
          </button>
        </div>

        {active && (
          <div className="mt-4 rounded border border-blue-200 bg-blue-50/60 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Activity size={14} className="animate-pulse"/>
                {phaseLabel(job.phase)}
              </div>
              <span className="text-xs font-bold tabular-nums text-blue-800">{percent}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded bg-blue-100">
              <div className="h-full rounded bg-blue-600 transition-all duration-500" style={{ width: `${percent}%` }}/>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-600">
              <span>CRM items: {number(job.processed_items)} / {number(job.total_items)}</span>
              <span>Inbox orders: {number(job.processed_inbox_orders)} / {number(job.total_inbox_orders)}</span>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Job #{job.id} · Progress is saved after every batch.
            </p>
          </div>
        )}

        {completed && (
          <div className="mt-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
            <div className="flex items-center gap-2 font-bold"><CheckCircle2 size={14}/> Balance refresh completed</div>
            <p className="mt-1">
              {number(job.processed_items)} CRM order items processed and {number(job.processed_inbox_orders)} dispatch inbox orders synchronized.
            </p>
          </div>
        )}

        {failed && (
          <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-3 text-xs text-red-800">
            <div className="flex items-center gap-2 font-bold"><AlertTriangle size={14}/> Balance refresh stopped</div>
            <p className="mt-1 whitespace-pre-wrap break-words">{job.error_message || "An unexpected error occurred."}</p>
            <p className="mt-1 text-[11px] text-red-700">
              The last completed batch is saved. Retry will continue from that checkpoint.
            </p>
            <button
              type="button"
              className={`${btnSecondary} mt-3`}
              onClick={retryBalances}
              disabled={retrying}
            >
              {retrying ? <><RefreshCw size={13} className="animate-spin"/> Resuming...</> : <><RotateCcw size={13}/> Resume Refresh</>}
            </button>
          </div>
        )}

        {job && !active && !completed && !failed && (
          <div className="mt-4 flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <Clock3 size={13}/> Latest refresh job: {job.status}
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
