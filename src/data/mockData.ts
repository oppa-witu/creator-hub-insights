export interface Creator {
  id: string;
  name: string;
  platform: "YouTube" | "TikTok" | "Instagram";
  followers: number;
  tier: "Nano" | "Micro" | "Macro" | "Mega";
  contractStatus: "Active" | "Expired" | "Pending";
  monthlyRevenue: number;
  avatar: string;
  team: string;
}

export interface RevenueEntry {
  id: string;
  creatorId: string;
  creatorName: string;
  month: string;
  brandDeal: number;
  platformAds: number;
  other: number;
  total: number;
}

export interface BrandDeal {
  id: string;
  brand: string;
  creatorName: string;
  value: number;
  stage: "Lead" | "Contacted" | "Negotiation" | "Closed Deal" | "Completed";
  date: string;
  assignedTo?: string | null;
  notes?: string;
  deadline?: string | null;
}

export interface ContentMetric {
  id: string;
  creatorName: string;
  platform: "YouTube" | "TikTok" | "Instagram";
  views: number;
  engagementRate: number;
  posts: number;
  month: string;
}

// No mock data — all data comes from the database
export const creators: Creator[] = [];
export const revenueData: RevenueEntry[] = [];
export const brandDeals: BrandDeal[] = [];
export const contentMetrics: ContentMetric[] = [];
export const monthlyKPI: { month: string; revenue: number; views: number; deals: number }[] = [];
