import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import EnterpriseShell from "./components/EnterpriseShell";
import OverviewPage from "./pages/OverviewPage";
import { AlertsPage, AnalyticsPage, DispatchesPage, PartiesPage, ProductsPage, RevisionsPage, SyncPage } from "./pages/DataPages";
import "./enterprise-dashboard.css";

export default function EnterpriseDashboard() {
  const { user } = useAuth();
  const role = user?.role?.toUpperCase();
  if (!user) return <Navigate to="/login" replace />;
  if (!(["ADMIN", "CRM"].includes(role))) return <Navigate to="/no-permission" replace />;
  const isCRM = role === "CRM";
  return <Routes>
    <Route element={<EnterpriseShell />}>
      <Route index element={<OverviewPage isCRM={isCRM}/>}/>
      <Route path="dispatches" element={<DispatchesPage isCRM={isCRM}/>}/>
      <Route path="analytics" element={<AnalyticsPage isCRM={isCRM}/>}/>
      <Route path="parties" element={<PartiesPage isCRM={isCRM}/>}/>
      <Route path="products" element={<ProductsPage/>}/>
      {!isCRM && <>
        <Route path="revisions" element={<RevisionsPage/>}/>
        <Route path="sync" element={<SyncPage/>}/>
        <Route path="alerts" element={<AlertsPage/>}/>
      </>}
      <Route path="*" element={<Navigate to="/enterprise" replace/>}/>
    </Route>
  </Routes>;
}
