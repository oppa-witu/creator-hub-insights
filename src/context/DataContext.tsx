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
  addCreator: (item: Omit<Creator, "id">) => Promise<void>;
  addRevenueEntry: (item: Omit<RevenueEntry, "id">) => Promise<void>;
  addBrandDeal: (item: Omit<BrandDeal, "id">) => Promise<void>;
  addContentMetric: (item: Omit<ContentMetric, "id">) => Promise<void>;
  updateCreator: (id: string, updates: Partial<Creator>) => Promise<void>;
  deleteCreator: (id: string) => Promise<void>;
  updateRevenue: (id: string, updates: Partial<RevenueEntry>) => Promise<void>;
  deleteRevenue: (id: string) => Promise<void>;
  updateBrandDeal: (id: string, updates: Partial<BrandDeal>) => Promise<void>;
  deleteBrandDeal: (id: string) => Promise<void>;
  updateContentMetric: (id: string, updates: Partial<ContentMetric>) => Promise<void>;
  deleteContentMetric: (id: string) => Promise<void>;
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

  // --- Add ---
  const addCreators = useCallback(async (items: Creator[]) => {
    const rows = items.map((i) => ({ name: i.name, platform: i.platform, followers: i.followers, tier: i.tier, contract_status: i.contractStatus, monthly_revenue: i.monthlyRevenue, avatar: i.avatar, team: i.team }));
    const { data } = await supabase.from("creators").insert(rows).select();
    if (data) setCreators((prev) => [...prev, ...data.map(mapCreator)]);
  }, []);

  const addRevenue = useCallback(async (items: RevenueEntry[]) => {
    const rows = items.map((i) => ({ creator_id: i.creatorId, creator_name: i.creatorName, month: i.month, brand_deal: i.brandDeal, platform_ads: i.platformAds, other: i.other, total: i.total }));
    const { data } = await supabase.from("revenue_entries").insert(rows).select();
    if (data) setRevenueData((prev) => [...prev, ...data.map(mapRevenue)]);
  }, []);

  const addBrandDeals = useCallback(async (items: BrandDeal[]) => {
    const rows = items.map((i) => ({ brand: i.brand, creator_name: i.creatorName, value: i.value, stage: i.stage, date: i.date }));
    const { data } = await supabase.from("brand_deals").insert(rows).select();
    if (data) setBrandDeals((prev) => [...prev, ...data.map(mapBrandDeal)]);
  }, []);

  const addContentMetrics = useCallback(async (items: ContentMetric[]) => {
    const rows = items.map((i) => ({ creator_name: i.creatorName, platform: i.platform, views: i.views, engagement_rate: i.engagementRate, posts: i.posts, month: i.month }));
    const { data } = await supabase.from("content_metrics").insert(rows).select();
    if (data) setContentMetrics((prev) => [...prev, ...data.map(mapContentMetric)]);
  }, []);

  // --- Add Single ---
  const addCreator = useCallback(async (item: Omit<Creator, "id">) => {
    const row = { name: item.name, platform: item.platform, followers: item.followers, tier: item.tier, contract_status: item.contractStatus, monthly_revenue: item.monthlyRevenue, avatar: item.avatar, team: item.team };
    const { data } = await supabase.from("creators").insert(row).select();
    if (data) setCreators((prev) => [...prev, ...data.map(mapCreator)]);
  }, []);

  const addRevenueEntry = useCallback(async (item: Omit<RevenueEntry, "id">) => {
    const row = { creator_id: item.creatorId, creator_name: item.creatorName, month: item.month, brand_deal: item.brandDeal, platform_ads: item.platformAds, other: item.other, total: item.total };
    const { data } = await supabase.from("revenue_entries").insert(row).select();
    if (data) setRevenueData((prev) => [...prev, ...data.map(mapRevenue)]);
  }, []);

  const addBrandDeal = useCallback(async (item: Omit<BrandDeal, "id">) => {
    const row = { brand: item.brand, creator_name: item.creatorName, value: item.value, stage: item.stage, date: item.date };
    const { data } = await supabase.from("brand_deals").insert(row).select();
    if (data) setBrandDeals((prev) => [...prev, ...data.map(mapBrandDeal)]);
  }, []);

  const addContentMetric = useCallback(async (item: Omit<ContentMetric, "id">) => {
    const row = { creator_name: item.creatorName, platform: item.platform, views: item.views, engagement_rate: item.engagementRate, posts: item.posts, month: item.month };
    const { data } = await supabase.from("content_metrics").insert(row).select();
    if (data) setContentMetrics((prev) => [...prev, ...data.map(mapContentMetric)]);
  }, []);

  // --- Update ---
  const updateCreator = useCallback(async (id: string, updates: Partial<Creator>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.platform !== undefined) dbUpdates.platform = updates.platform;
    if (updates.followers !== undefined) dbUpdates.followers = updates.followers;
    if (updates.tier !== undefined) dbUpdates.tier = updates.tier;
    if (updates.contractStatus !== undefined) dbUpdates.contract_status = updates.contractStatus;
    if (updates.monthlyRevenue !== undefined) dbUpdates.monthly_revenue = updates.monthlyRevenue;
    if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
    if (updates.team !== undefined) dbUpdates.team = updates.team;
    const { error } = await supabase.from("creators").update(dbUpdates).eq("id", id);
    if (!error) setCreators((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  }, []);

  const deleteCreator = useCallback(async (id: string) => {
    const { error } = await supabase.from("creators").delete().eq("id", id);
    if (!error) setCreators((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateRevenue = useCallback(async (id: string, updates: Partial<RevenueEntry>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.creatorName !== undefined) dbUpdates.creator_name = updates.creatorName;
    if (updates.month !== undefined) dbUpdates.month = updates.month;
    if (updates.brandDeal !== undefined) dbUpdates.brand_deal = updates.brandDeal;
    if (updates.platformAds !== undefined) dbUpdates.platform_ads = updates.platformAds;
    if (updates.other !== undefined) dbUpdates.other = updates.other;
    if (updates.total !== undefined) dbUpdates.total = updates.total;
    const { error } = await supabase.from("revenue_entries").update(dbUpdates).eq("id", id);
    if (!error) setRevenueData((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  }, []);

  const deleteRevenue = useCallback(async (id: string) => {
    const { error } = await supabase.from("revenue_entries").delete().eq("id", id);
    if (!error) setRevenueData((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateBrandDeal = useCallback(async (id: string, updates: Partial<BrandDeal>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.brand !== undefined) dbUpdates.brand = updates.brand;
    if (updates.creatorName !== undefined) dbUpdates.creator_name = updates.creatorName;
    if (updates.value !== undefined) dbUpdates.value = updates.value;
    if (updates.stage !== undefined) dbUpdates.stage = updates.stage;
    if (updates.date !== undefined) dbUpdates.date = updates.date;
    const { error } = await supabase.from("brand_deals").update(dbUpdates).eq("id", id);
    if (!error) setBrandDeals((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  }, []);

  const deleteBrandDeal = useCallback(async (id: string) => {
    const { error } = await supabase.from("brand_deals").delete().eq("id", id);
    if (!error) setBrandDeals((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const updateContentMetric = useCallback(async (id: string, updates: Partial<ContentMetric>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.creatorName !== undefined) dbUpdates.creator_name = updates.creatorName;
    if (updates.platform !== undefined) dbUpdates.platform = updates.platform;
    if (updates.views !== undefined) dbUpdates.views = updates.views;
    if (updates.engagementRate !== undefined) dbUpdates.engagement_rate = updates.engagementRate;
    if (updates.posts !== undefined) dbUpdates.posts = updates.posts;
    if (updates.month !== undefined) dbUpdates.month = updates.month;
    const { error } = await supabase.from("content_metrics").update(dbUpdates).eq("id", id);
    if (!error) setContentMetrics((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  }, []);

  const deleteContentMetric = useCallback(async (id: string) => {
    const { error } = await supabase.from("content_metrics").delete().eq("id", id);
    if (!error) setContentMetrics((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return (
    <DataContext.Provider value={{
      creators, revenueData, brandDeals, contentMetrics, loading,
      addCreators, addRevenue, addBrandDeals, addContentMetrics,
      addCreator, addRevenueEntry, addBrandDeal, addContentMetric,
      updateCreator, deleteCreator, updateRevenue, deleteRevenue,
      updateBrandDeal, deleteBrandDeal, updateContentMetric, deleteContentMetric,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}

function mapCreator(row: any): Creator {
  return { id: row.id, name: row.name, platform: row.platform, followers: Number(row.followers), tier: row.tier, contractStatus: row.contract_status, monthlyRevenue: Number(row.monthly_revenue), avatar: row.avatar, team: row.team || "YouTube Long" };
}
function mapRevenue(row: any): RevenueEntry {
  return { id: row.id, creatorId: row.creator_id, creatorName: row.creator_name, month: row.month, brandDeal: Number(row.brand_deal), platformAds: Number(row.platform_ads), other: Number(row.other), total: Number(row.total) };
}
function mapBrandDeal(row: any): BrandDeal {
  return { id: row.id, brand: row.brand, creatorName: row.creator_name, value: Number(row.value), stage: row.stage, date: row.date, assignedTo: row.assigned_to, notes: row.notes || "", deadline: row.deadline };
}
function mapContentMetric(row: any): ContentMetric {
  return { id: row.id, creatorName: row.creator_name, platform: row.platform, views: Number(row.views), engagementRate: Number(row.engagement_rate), posts: Number(row.posts), month: row.month };
}
