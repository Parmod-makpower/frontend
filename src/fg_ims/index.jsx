import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navigate, Route, Routes } from "react-router-dom";
import FGIMSShell from "./components/FGIMSShell";
import OverviewPage from "./pages/OverviewPage";
import InOutPage from "./pages/InOutPage";
import DispatchPage from "./pages/DispatchPage";
import DispatchHistoryPage from "./pages/DispatchHistoryPage";
import ReportsPage from "./pages/ReportsPage";
import SamplingPage from "./pages/SamplingPage";
import NotInStockPage from "./pages/NotInStockPage";
import OrdersPage from "./pages/OrdersPage";
import TimelinePage from "./pages/TimelinePage";

const fgImsQueryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, refetchOnReconnect: false } },
});

export default function FGIMSDashboard() {
  return (
    <QueryClientProvider client={fgImsQueryClient}>
      <Routes>
        <Route element={<FGIMSShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="dispatch" element={<DispatchPage />} />
          <Route path="dispatch-history" element={<DispatchHistoryPage />} />
          <Route path="timeline" element={<TimelinePage />} />
          <Route path="not-in-stock" element={<NotInStockPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="ledger" element={<InOutPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="sampling" element={<SamplingPage />} />
          <Route path="*" element={<Navigate to="/fg-ims" replace />} />
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}
