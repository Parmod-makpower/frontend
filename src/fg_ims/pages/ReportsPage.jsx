import React from "react";
import { PageTitle, Panel } from "../components/FGIMSUI";
import { NavLink } from "react-router-dom";
export default function ReportsPage(){return <div className="space-y-4"><PageTitle title="Reports" subtitle="Transaction reporting and history" /><Panel><p className="text-sm text-slate-600">All Dispatch, IN and OUT transactions are available in the unified Dispatch Register.</p><NavLink className="mt-3 inline-flex text-xs font-bold text-blue-700 underline" to="/fg-ims/dispatch-history">Open Dispatch Register</NavLink></Panel></div>}
