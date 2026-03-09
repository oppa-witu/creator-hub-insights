import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DataProvider } from "@/context/DataContext";
import DashboardLayout from "@/components/DashboardLayout";
import Overview from "@/pages/Overview";
import CreatorManagement from "@/pages/CreatorManagement";
import RevenueTracker from "@/pages/RevenueTracker";
import BrandDeals from "@/pages/BrandDeals";
import ContentPerformance from "@/pages/ContentPerformance";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <DataProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <DashboardLayout>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/creators" element={<CreatorManagement />} />
              <Route path="/revenue" element={<RevenueTracker />} />
              <Route path="/deals" element={<BrandDeals />} />
              <Route path="/content" element={<ContentPerformance />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </DashboardLayout>
        </BrowserRouter>
      </DataProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
