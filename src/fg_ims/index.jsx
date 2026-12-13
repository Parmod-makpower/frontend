import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import FGIMSShell from "./components/FGIMSShell";
import OverviewPage from "./pages/OverviewPage";
import StockPage from "./pages/StockPage";
import LedgerPage from "./pages/LedgerPage";
import DispatchPage from "./pages/DispatchPage";
import DispatchHistoryPage from "./pages/DispatchHistoryPage";
import TransferPage from "./pages/TransferPage";
import ReportsPage from "./pages/ReportsPage";
import SamplingPage from "./pages/SamplingPage";
import ManagePage from "./pages/ManagePage";

export default function FGIMSDashboard() {
  return (
    <Routes>
      <Route element={<FGIMSShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="dispatch" element={<DispatchPage />} />
        <Route path="dispatch-history" element={<DispatchHistoryPage />} />
        <Route path="stock" element={<StockPage />} />
        <Route path="ledger" element={<LedgerPage />} />
        <Route path="transfers" element={<TransferPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="sampling" element={<SamplingPage />} />
        <Route path="manage" element={<ManagePage />} />
        <Route path="*" element={<Navigate to="/fg-ims" replace />} />
      </Route>
    </Routes>
  );
}
