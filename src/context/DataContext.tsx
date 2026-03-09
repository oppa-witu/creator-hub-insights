import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  creators as initialCreators,
  revenueData as initialRevenue,
  brandDeals as initialBrandDeals,
  contentMetrics as initialContentMetrics,
  type Creator,
  type RevenueEntry,
  type BrandDeal,
  type ContentMetric,
} from "@/data/mockData";

interface DataContextType {
  creators: Creator[];
  revenueData: RevenueEntry[];
  brandDeals: BrandDeal[];
  contentMetrics: ContentMetric[];
  addCreators: (items: Creator[]) => void;
  addRevenue: (items: RevenueEntry[]) => void;
  addBrandDeals: (items: BrandDeal[]) => void;
  addContentMetrics: (items: ContentMetric[]) => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [creators, setCreators] = useState<Creator[]>(initialCreators);
  const [revenueData, setRevenueData] = useState<RevenueEntry[]>(initialRevenue);
  const [brandDeals, setBrandDeals] = useState<BrandDeal[]>(initialBrandDeals);
  const [contentMetrics, setContentMetrics] = useState<ContentMetric[]>(initialContentMetrics);

  const addCreators = (items: Creator[]) => setCreators((prev) => [...prev, ...items]);
  const addRevenue = (items: RevenueEntry[]) => setRevenueData((prev) => [...prev, ...items]);
  const addBrandDeals = (items: BrandDeal[]) => setBrandDeals((prev) => [...prev, ...items]);
  const addContentMetrics = (items: ContentMetric[]) => setContentMetrics((prev) => [...prev, ...items]);

  return (
    <DataContext.Provider value={{ creators, revenueData, brandDeals, contentMetrics, addCreators, addRevenue, addBrandDeals, addContentMetrics }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
