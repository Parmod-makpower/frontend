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
import TimelinePage from "./pages/TimelinePage";
import SettingsPage from "./pages/SettingsPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, refetchOnWindowFocus: false, retry: 1 } },
});

export default function FGIMSDashboard() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route element={<FGIMSShell/>}>
          <Route index element={<OverviewPage/>}/>
          <Route path="dispatch" element={<DispatchPage/>}/>
          <Route path="dispatch-history" element={<DispatchHistoryPage/>}/>
          <Route path="ledger" element={<InOutPage/>}/>
          <Route path="timeline" element={<TimelinePage/>}/>
          <Route path="reports" element={<ReportsPage/>}/>
          <Route path="sampling" element={<SamplingPage/>}/>
          <Route path="settings" element={<SettingsPage/>}/>
          <Route path="*" element={<Navigate to="/fg-ims" replace/>}/>
        </Route>
      </Routes>
    </QueryClientProvider>
  );
}
