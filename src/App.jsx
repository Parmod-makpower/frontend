import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "react-hot-toast";
const LoginPage = lazy(() => import("./pages/LoginPage"));
import ProtectedRoute from "./routes/ProtectedRoute";
const NotFound = lazy(() => import("./pages/NotFound"));
const NoPermission = lazy(() => import("./pages/NoPermission"));
import DashboardLayout from "./Layout/DashboardLayout";
const ProductPage = lazy(() => import("./pages/ProductPage"));
const SchemePage = lazy(() => import("./pages/SchemePage"));
const SchemeForm = lazy(() => import("./pages/SchemeForm"));
const CartPage = lazy(() => import("./pages/CartPage"));
const MoreOptionsPage = lazy(() => import("./Layout/MoreOptionPage"));
const CRMOrderDetailPage = lazy(() => import("./pages/CRM/CRMOrderDetailPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const HomeRedirector = lazy(() => import("./routes/HomeRedirector"));
const SaleNamePage = lazy(() => import("./pages/SaleNamePage"));
const SearchBarPage = lazy(() => import("./pages/SearchBarPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CategorySearchPage = lazy(() => import("./pages/CategorySearchPage"));
const AllCategoriesPage = lazy(() => import("./pages/AllCategoriesPage"));
const ConfirmOrderPage = lazy(() => import("./pages/SS/ConfirmOrderPage"));
const AddNewUser = lazy(() => import("./pages/CRM/AddNewUser"));
const AllUsersList = lazy(() => import("./pages/CRM/AllUsersList"));
const CRMOrderListPage = lazy(() => import("./pages/CRM/CRMOrderListPage"));
const UserSchemesPage = lazy(() => import("./pages/UserSchemesPage"));
const CRMVerifiedHistoryPage = lazy(() => import("./pages/CRM/CRMVerifiedHistoryPage"));
const CRMVerifiedDetailsPage = lazy(() => import("./pages/CRM/CRMVerifiedDetailsPage"));
const InactiveProductsPage = lazy(() => import("./pages/InactiveProductsPage"));
const SubCategoryPage = lazy(() => import("./pages/SubCategoryPage"));
const Dashboard = lazy(() => import("./pages/ADMIN/Dashboard"));
const TemperedPage = lazy(() => import("./pages/TemperedPage"));
const BatteryPage = lazy(() => import("./pages/BatteryPage"));
const OrderTrackPage = lazy(() => import("./pages/CRM/OrderTrackPage"));
const OrderListPage = lazy(() => import("./pages/SS/OrderListPage"));
const ProductUsageReportPage = lazy(() => import("./pages/ProductUsageReportPage"));
const ConfirmOrderPageDS = lazy(() => import("./pages/DS/ConfirmOrderPageDS"));
const DSOrdersPage = lazy(() => import("./pages/DS/DSOrdersPage"));
const GoaTripSheetPage = lazy(() => import("./pages/CRM/GoaTripSheetPage"));
const DispatchEntriesPage = lazy(() => import("./pages/ADMIN/DispatchEntriesPage"));
const OrderGoogleSheet = lazy(() => import("./pages/CRM/OrderGoogleSheet"));
const NotInStockReportPage = lazy(() => import("./pages/CRM/NotInStockReportPage"));
const TrackingOrdersPage = lazy(() => import("./pages/CRM/TrackingOrdersPage"));
const OtherSchemePage = lazy(() => import("./pages/OtherSchemePage"));
const AdminCRM_DS_ordersPage = lazy(() => import("./pages/DS/AdminCRM_DS_ordersPage"));
const DSOrderDetailsPage = lazy(() => import("./pages/DS/DSOrderDetailsPage"));
const CargoPage = lazy(() => import("./pages/CargoPage"));
const GSTPage = lazy(() => import("./pages/GSTPage"));
const NewLaunchingPage = lazy(() => import("./pages/NewLaunchingPage"));
const SettingsPage = lazy(() => import("./pages/ADMIN/SettingsPage"));
const OrdersReportPage = lazy(() => import("./pages/ADMIN/OrdersReportPage"));
const HROrderListPage = lazy(() => import("./pages/hr/HROrderListPage"));
const ProductImagesPDF = lazy(() => import("./pages/CRM/ProductImagesPDF"));
import PWAUpdatePrompt from "./components/PWAUpdatePrompt";
const SparePartsProductPage = lazy(() => import("./pages/SparePartsProductPage"));
const ASMDashboard = lazy(() => import("./pages/ASM/ASMDashboard"));
const ASMSSDetailPage = lazy(() => import("./pages/ASM/ASMSSDetailPage"));
const ASMAssignmentPage = lazy(() => import("./pages/CRM/ASMAssignmentPage"));
const PriceManagementPage = lazy(() => import("./pages/ADMIN/PriceManagementPage"));
const PriceHistoryPage = lazy(() => import("./pages/ADMIN/PriceHistoryPage"));
const CRMNewOrderPage = lazy(() => import("./pages/CRM/CRMNewOrderPage"));
const AllProductsPage = lazy(() => import("./pages/Products/AllProductsPage"));
const OrderRecordsPage = lazy(() => import("./pages/OrderRecords/OrderRecordsPage"));
const DocumentsModule = lazy(() => import("./documents"));
const FGIMSDashboard = lazy(() => import("./fg_ims"));
export default function App() {
  useEffect(() => {
    // Pinch zoom रोकने के लिए
    const handleTouchMove = (e) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    // Double-tap zoom रोकने के लिए
    let lastTouchEnd = 0;
    const handleTouchEnd = (e) => {
      const now = new Date().getTime();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd, { passive: false });

    return () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />

      <PWAUpdatePrompt />
      <Suspense fallback={
        <div className="flex min-h-[100vh] items-center justify-center bg-slate-950 text-sm text-slate-400">
          Loading page...
        </div>
      }>
      <Routes>


 
        




        <Route path="/login" element={<LoginPage />} />
        <Route path="" element={<HomeRedirector />} />
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>

          <Route path="/home" element={<ProtectedRoute ><HomePage /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute ><SearchBarPage /></ProtectedRoute>} />
          <Route path="/category/:categoryKeyword" element={<CategorySearchPage />} />
          <Route path="/all-categories" element={<AllCategoriesPage />} />
          <Route path="/category/:category/subcategories" element={<SubCategoryPage />} />
          <Route
            path="/spare-parts/:partGroup"
            element={<SparePartsProductPage />}
          />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          <Route path="/more" element={<MoreOptionsPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tempered/:categoryKeyword" element={<TemperedPage />} />
          <Route path="/batteries/:categoryKeyword" element={<BatteryPage />} />
          <Route path="/cargo" element={<CargoPage />} />
          <Route path="/gst" element={<GSTPage />} />
          <Route path="/new-launching" element={<NewLaunchingPage />} />
          <Route path="/remarks" element={<HROrderListPage />} />
           <Route path="/product-usage" element={<ProductUsageReportPage />} />
           <Route path="/pr" element={<AllProductsPage />} />

          <Route path="/all/orders-history" element={<CRMVerifiedHistoryPage />} />
          <Route path="/orders-tracking" element={<TrackingOrdersPage />} />
          <Route path="/orders-tracking/:orderId" element={<OrderTrackPage />} />
          <Route path="/ds/orders-details/:order_id" element={<DSOrderDetailsPage />} />
          <Route path="/ds/orders" element={<AdminCRM_DS_ordersPage />} />
          <Route path="/order/:id/details" element={<ProtectedRoute ><CRMVerifiedDetailsPage /></ProtectedRoute>} />

        

          <Route path="/user-schemes" element={<ProtectedRoute ><UserSchemesPage /></ProtectedRoute>} />
          <Route path="/goa-couple-trip-schemes" element={<ProtectedRoute ><OtherSchemePage /></ProtectedRoute>} />
          <Route path="/inactive" element={<ProtectedRoute allowedRoles={['ADMIN']}><InactiveProductsPage /></ProtectedRoute>} />
          <Route path="/google-sheet" element={<ProtectedRoute ><OrderGoogleSheet /></ProtectedRoute>} />
          <Route path="/not-in-stock-reports" element={<ProtectedRoute><NotInStockReportPage /></ProtectedRoute>} />
          <Route path="/goa-trip-data" element={<ProtectedRoute><GoaTripSheetPage /></ProtectedRoute>} />
          <Route path="/product-images-pdf" element={<ProtectedRoute><ProductImagesPDF /></ProtectedRoute>} />


          <Route path="/setting" element={<ProtectedRoute allowedRoles={['ADMIN']}><SettingsPage /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute allowedRoles={['ADMIN']}><ProductPage /></ProtectedRoute>} />
          <Route path="/sale-name" element={<ProtectedRoute allowedRoles={['ADMIN']}><SaleNamePage /></ProtectedRoute>} />
          <Route path="/schemes" element={<ProtectedRoute allowedRoles={['ADMIN']}><SchemePage /></ProtectedRoute>} />
          <Route path="/schemes/new" element={<ProtectedRoute allowedRoles={['ADMIN']}><SchemeForm /></ProtectedRoute>} />
          <Route path="/schemes/edit/:id" element={<ProtectedRoute allowedRoles={['ADMIN']}><SchemeForm /></ProtectedRoute>} />
          <Route path="/orders-report" element={<OrdersReportPage />} />

          <Route path="/dispatch-entries" element={<ProtectedRoute allowedRoles={['ADMIN']}><DispatchEntriesPage /></ProtectedRoute>} />

          <Route path="/add-new-user" element={<ProtectedRoute ><AddNewUser /></ProtectedRoute>} />
          <Route path="/all-users/list" element={<ProtectedRoute ><AllUsersList /></ProtectedRoute>} />
          <Route path="/crm/orders" element={<ProtectedRoute allowedRoles={['CRM']}><CRMOrderListPage /></ProtectedRoute>} />
          <Route path="/crm/orders/:orderId" element={<ProtectedRoute allowedRoles={['CRM']}><CRMOrderDetailPage /></ProtectedRoute>} />


          <Route path="/ss-page" element={<ProtectedRoute allowedRoles={['SS']}><HomePage /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/confirm-order" element={<ProtectedRoute ><ConfirmOrderPage /></ProtectedRoute>} />
          <Route path="/ss/history" element={<ProtectedRoute allowedRoles={['SS']}><OrderListPage /></ProtectedRoute>} />
          <Route path="/confirm-order-ds" element={<ProtectedRoute allowedRoles={['DS']}><ConfirmOrderPageDS /></ProtectedRoute>} />
          <Route path="/ds/my-orders" element={<ProtectedRoute allowedRoles={['DS']}><DSOrdersPage /></ProtectedRoute>} />


          <Route path="/asm" element={<ProtectedRoute allowedRoles={["ASM"]}> <ASMDashboard /> </ProtectedRoute>} />
          <Route path="/asm/ss/:ss_id" element={<ProtectedRoute allowedRoles={["ASM"]}> <ASMSSDetailPage /></ProtectedRoute>} />
          <Route path="/asm-assignment" element={<ProtectedRoute allowedRoles={["CRM", "ADMIN"]}> <ASMAssignmentPage /> </ProtectedRoute>} />

          <Route path="/price-management" element={<ProtectedRoute allowedRoles={["ADMIN", "CRM"]}><PriceManagementPage /> </ProtectedRoute>} />
          <Route path="/price-management/history" element={<ProtectedRoute allowedRoles={["ADMIN", "CRM"]}><PriceHistoryPage />  </ProtectedRoute>} />
          <Route path="/crm/new-order" element={<ProtectedRoute allowedRoles={["CRM"]}> <CRMNewOrderPage /> </ProtectedRoute>} />

          <Route path="/order-records" element={<OrderRecordsPage />}/>




          {/* EMP */}
          <Route path="/documents/*" element={<ProtectedRoute><DocumentsModule /></ProtectedRoute>} />


          <Route path="/fg-ims/*" element={<ProtectedRoute allowedRoles={["ADMIN", "CRM", "DIS", "AC", "PUR", "RW", "REJ"]}>   <FGIMSDashboard /> </ProtectedRoute>}/>
          
        </Route>




        <Route path="/no-permission" element={<NoPermission />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
