import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Creator, RevenueEntry, BrandDeal, ContentMetric } from "@/data/mockData";

interface DataContextType {
  creators: Creator[];
  revenueData: RevenueEntry[];
  brandDeals: BrandDeal[];
  contentMetrics: ContentMetric[];
  loading: boolean;
  addCreators: (items: Creator[]) => Promise<void>;
  addRevenue: (items: RevenueEntry[]) => Promise<void>;
  addBrandDeals: (items: BrandDeal[]) => Promise<void>;
  addContentMetrics: (items: ContentMetric[]) => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueEntry[]>([]);
  const [brandDeals, setBrandDeals] = useState<BrandDeal[]>([]);
  const [contentMetrics, setContentMetrics] = useState<ContentMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      const [c, r, b, m] = await Promise.all([
        supabase.from("creators").select("*"),
        supabase.from("revenue_entries").select("*"),
        supabase.from("brand_deals").select("*"),
        supabase.from("content_metrics").select("*"),
      ]);

      if (c.data) setCreators(c.data.map(mapCreator));
      if (r.data) setRevenueData(r.data.map(mapRevenue));
      if (b.data) setBrandDeals(b.data.map(mapBrandDeal));
      if (m.data) setContentMetrics(m.data.map(mapContentMetric));
      setLoading(false);
    }
    fetchAll();
  }, []);

  const addCreators = useCallback(async (items: Creator[]) => {
    const rows = items.map((i) => ({
      name: i.name,
      platform: i.platform,
      followers: i.followers,
      tier: i.tier,
      contract_status: i.contractStatus,
      monthly_revenue: i.monthlyRevenue,
      avatar: i.avatar,
    }));
    const { data } = await supabase.from("creators").insert(rows).select();
    if (data) setCreators((prev) => [...prev, ...data.map(mapCreator)]);
  }, []);

  const addRevenue = useCallback(async (items: RevenueEntry[]) => {
    const rows = items.map((i) => ({
      creator_id: i.creatorId,
      creator_name: i.creatorName,
      month: i.month,
      brand_deal: i.brandDeal,
      platform_ads: i.platformAds,
      other: i.other,
      total: i.total,
    }));
    const { data } = await supabase.from("revenue_entries").insert(rows).select();
    if (data) setRevenueData((prev) => [...prev, ...data.map(mapRevenue)]);
  }, []);

  const addBrandDeals = useCallback(async (items: BrandDeal[]) => {
    const rows = items.map((i) => ({
      brand: i.brand,
      creator_name: i.creatorName,
      value: i.value,
      stage: i.stage,
      date: i.date,
    }));
    const { data } = await supabase.from("brand_deals").insert(rows).select();
    if (data) setBrandDeals((prev) => [...prev, ...data.map(mapBrandDeal)]);
  }, []);

  const addContentMetrics = useCallback(async (items: ContentMetric[]) => {
    const rows = items.map((i) => ({
      creator_name: i.creatorName,
      platform: i.platform,
      views: i.views,
      engagement_rate: i.engagementRate,
      posts: i.posts,
      month: i.month,
    }));
    const { data } = await supabase.from("content_metrics").insert(rows).select();
    if (data) setContentMetrics((prev) => [...prev, ...data.map(mapContentMetric)]);
  }, []);

  return (
    <DataContext.Provider value={{ creators, revenueData, brandDeals, contentMetrics, loading, addCreators, addRevenue, addBrandDeals, addContentMetrics }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}

// Mappers: DB snake_case → app camelCase
function mapCreator(row: any): Creator {
  return {
    id: row.id,
    name: row.name,
    platform: row.platform,
    followers: Number(row.followers),
    tier: row.tier,
    contractStatus: row.contract_status,
    monthlyRevenue: Number(row.monthly_revenue),
    avatar: row.avatar,
  };
}

function mapRevenue(row: any): RevenueEntry {
  return {
    id: row.id,
    creatorId: row.creator_id,
    creatorName: row.creator_name,
    month: row.month,
    brandDeal: Number(row.brand_deal),
    platformAds: Number(row.platform_ads),
    other: Number(row.other),
    total: Number(row.total),
  };
}

function mapBrandDeal(row: any): BrandDeal {
  return {
    id: row.id,
    brand: row.brand,
    creatorName: row.creator_name,
    value: Number(row.value),
    stage: row.stage,
    date: row.date,
  };
}

function mapContentMetric(row: any): ContentMetric {
  return {
    id: row.id,
    creatorName: row.creator_name,
    platform: row.platform,
    views: Number(row.views),
    engagementRate: Number(row.engagement_rate),
    posts: Number(row.posts),
    month: row.month,
  };
}
