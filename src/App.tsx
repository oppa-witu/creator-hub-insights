import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";
import Overview from "@/pages/Overview";
import CreatorManagement from "@/pages/CreatorManagement";
import AdminPanel from "@/pages/AdminPanel";
import RevenueTracker from "@/pages/RevenueTracker";
import BrandDeals from "@/pages/BrandDeals";
import ContentPerformance from "@/pages/ContentPerformance";
import Auth from "@/pages/Auth";
import ResetPassword from "@/pages/ResetPassword";
import ProfileSettings from "@/pages/ProfileSettings";
import TaskList from "@/pages/TaskList";
import BrandPipeline from "@/pages/BrandPipeline";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <DataProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <Routes>
                        <Route path="/" element={<Overview />} />
                        <Route path="/creators" element={<CreatorManagement />} />
                        <Route path="/revenue" element={<RevenueTracker />} />
                        <Route path="/deals" element={<BrandDeals />} />
                        <Route path="/content" element={<ContentPerformance />} />
                        <Route path="/tasks" element={<TaskList />} />
                        <Route path="/brand-pipeline" element={<BrandPipeline />} />
                        <Route path="/profile" element={<ProfileSettings />} />
                        <Route path="/admin" element={<AdminPanel />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
