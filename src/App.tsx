import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { MainLayout } from "@/components/layout/MainLayout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import GrowthCycles from "./pages/GrowthCycles";
import CycleDetail from "./pages/CycleDetail";
import Batches from "./pages/Batches";
import BatchDetail from "./pages/BatchDetail";
import StageDetail from "./pages/StageDetail";
import StageManagement from "./pages/StageManagement";
import DailyLogs from "./pages/DailyLogs";
import Strains from "./pages/Strains";
import Environmental from "./pages/Environmental";
import QMS from "./pages/QMS";
import Deviations from "./pages/Deviations";
import SOPs from "./pages/SOPs";
import SOPDetail from "./pages/SOPDetail";
import Audits from "./pages/Audits";
import COARecords from "./pages/COARecords";
import Clients from "./pages/Clients";
import Dispatch from "./pages/Dispatch";
import Inventory from "./pages/Inventory";
import Suppliers from "./pages/Suppliers";
import PurchaseOrders from "./pages/PurchaseOrders";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
// QMS Pages
import Training from "./pages/Training";
import ChangeControl from "./pages/ChangeControl";
import RiskManagement from "./pages/RiskManagement";
import Equipment from "./pages/Equipment";
import BatchRecords from "./pages/BatchRecords";
import Cleaning from "./pages/Cleaning";
import Complaints from "./pages/Complaints";
import Validation from "./pages/Validation";
import Hygiene from "./pages/Hygiene";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Dashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <MainLayout>
                    <Users />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/growth-cycles"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <GrowthCycles />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cycles/:cycleId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <CycleDetail />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/batches"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Batches />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/batches/stages"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <StageManagement />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/batches/:batchId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <BatchDetail />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/batches/:batchId/stages/:stageId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <StageDetail />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/strains"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Strains />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/daily-logs"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <DailyLogs />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/environmental"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Environmental />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/qms"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <QMS />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/deviations"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Deviations />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/sops"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <SOPs />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/sops/:id"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <SOPDetail />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/audits"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Audits />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/coa-records"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <COARecords />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/clients"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Clients />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dispatch"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Dispatch />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Inventory />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suppliers"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suppliers />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/purchase-orders"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <PurchaseOrders />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Analytics />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute requiredRoles={['admin']}>
                  <MainLayout>
                    <Settings />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            {/* Redirect authenticated users from root to dashboard */}
            <Route
              path="/training"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Training />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/change-control"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ChangeControl />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/risk-management"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <RiskManagement />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/equipment"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Equipment />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/batch-records"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <BatchRecords />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cleaning"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Cleaning />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaints"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Complaints />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/validation"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Validation />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/hygiene"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Hygiene />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            {/* Redirect authenticated users from root to dashboard */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
