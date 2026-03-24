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

export const creators: Creator[] = [
  { id: "1", name: "Alex Rivera", platform: "YouTube", followers: 1250000, tier: "Macro", contractStatus: "Active", monthlyRevenue: 18500, avatar: "AR", team: "YouTube Long" },
  { id: "2", name: "Mia Chen", platform: "TikTok", followers: 890000, tier: "Macro", contractStatus: "Active", monthlyRevenue: 12300, avatar: "MC", team: "TikTok" },
  { id: "3", name: "Jake Thompson", platform: "Instagram", followers: 45000, tier: "Micro", contractStatus: "Active", monthlyRevenue: 3200, avatar: "JT", team: "Facebook" },
  { id: "4", name: "Sofia Martinez", platform: "YouTube", followers: 320000, tier: "Macro", contractStatus: "Pending", monthlyRevenue: 8900, avatar: "SM", team: "YouTube Short" },
  { id: "5", name: "Liam Park", platform: "TikTok", followers: 5200, tier: "Nano", contractStatus: "Active", monthlyRevenue: 850, avatar: "LP", team: "TikTok" },
  { id: "6", name: "Emma Wilson", platform: "Instagram", followers: 78000, tier: "Micro", contractStatus: "Expired", monthlyRevenue: 0, avatar: "EW", team: "Shopee Reel" },
  { id: "7", name: "Noah Davis", platform: "YouTube", followers: 2100000, tier: "Mega", contractStatus: "Active", monthlyRevenue: 32000, avatar: "ND", team: "YouTube Long" },
  { id: "8", name: "Olivia Brown", platform: "TikTok", followers: 150000, tier: "Micro", contractStatus: "Active", monthlyRevenue: 5400, avatar: "OB", team: "Shopee Reel" },
];

export const revenueData: RevenueEntry[] = [
  { id: "1", creatorId: "1", creatorName: "Alex Rivera", month: "Jan 2026", brandDeal: 8000, platformAds: 7500, other: 3000, total: 18500 },
  { id: "2", creatorId: "1", creatorName: "Alex Rivera", month: "Feb 2026", brandDeal: 10000, platformAds: 8200, other: 2800, total: 21000 },
  { id: "3", creatorId: "2", creatorName: "Mia Chen", month: "Jan 2026", brandDeal: 5000, platformAds: 4800, other: 2500, total: 12300 },
  { id: "4", creatorId: "2", creatorName: "Mia Chen", month: "Feb 2026", brandDeal: 6200, platformAds: 5100, other: 2200, total: 13500 },
  { id: "5", creatorId: "7", creatorName: "Noah Davis", month: "Jan 2026", brandDeal: 15000, platformAds: 12000, other: 5000, total: 32000 },
  { id: "6", creatorId: "7", creatorName: "Noah Davis", month: "Feb 2026", brandDeal: 18000, platformAds: 13500, other: 4500, total: 36000 },
  { id: "7", creatorId: "4", creatorName: "Sofia Martinez", month: "Jan 2026", brandDeal: 3500, platformAds: 3200, other: 2200, total: 8900 },
  { id: "8", creatorId: "3", creatorName: "Jake Thompson", month: "Jan 2026", brandDeal: 1200, platformAds: 1200, other: 800, total: 3200 },
];

export const brandDeals: BrandDeal[] = [
  { id: "1", brand: "Nike", creatorName: "Alex Rivera", value: 25000, stage: "Closed Deal", date: "2026-02-15" },
  { id: "2", brand: "Samsung", creatorName: "Noah Davis", value: 40000, stage: "Negotiation", date: "2026-03-01" },
  { id: "3", brand: "Spotify", creatorName: "Mia Chen", value: 12000, stage: "Contacted", date: "2026-03-03" },
  { id: "4", brand: "Adobe", creatorName: "Sofia Martinez", value: 8000, stage: "Lead", date: "2026-03-05" },
  { id: "5", brand: "Red Bull", creatorName: "Alex Rivera", value: 30000, stage: "Negotiation", date: "2026-02-28" },
  { id: "6", brand: "Sephora", creatorName: "Olivia Brown", value: 5000, stage: "Contacted", date: "2026-03-02" },
  { id: "7", brand: "Apple", creatorName: "Noah Davis", value: 50000, stage: "Lead", date: "2026-03-04" },
  { id: "8", brand: "Coca-Cola", creatorName: "Mia Chen", value: 18000, stage: "Closed Deal", date: "2026-01-20" },
];

export const contentMetrics: ContentMetric[] = [
  { id: "1", creatorName: "Alex Rivera", platform: "YouTube", views: 2450000, engagementRate: 4.8, posts: 12, month: "Feb 2026" },
  { id: "2", creatorName: "Mia Chen", platform: "TikTok", views: 8900000, engagementRate: 7.2, posts: 45, month: "Feb 2026" },
  { id: "3", creatorName: "Jake Thompson", platform: "Instagram", views: 320000, engagementRate: 5.1, posts: 20, month: "Feb 2026" },
  { id: "4", creatorName: "Sofia Martinez", platform: "YouTube", views: 980000, engagementRate: 3.9, posts: 8, month: "Feb 2026" },
  { id: "5", creatorName: "Liam Park", platform: "TikTok", views: 450000, engagementRate: 9.5, posts: 60, month: "Feb 2026" },
  { id: "6", creatorName: "Emma Wilson", platform: "Instagram", views: 180000, engagementRate: 6.3, posts: 15, month: "Feb 2026" },
  { id: "7", creatorName: "Noah Davis", platform: "YouTube", views: 5200000, engagementRate: 5.6, posts: 10, month: "Feb 2026" },
  { id: "8", creatorName: "Olivia Brown", platform: "TikTok", views: 1200000, engagementRate: 8.1, posts: 35, month: "Feb 2026" },
];

export const monthlyKPI = [
  { month: "Sep", revenue: 52000, views: 12000000, deals: 3 },
  { month: "Oct", revenue: 58000, views: 14500000, deals: 5 },
  { month: "Nov", revenue: 61000, views: 15200000, deals: 4 },
  { month: "Dec", revenue: 72000, views: 18000000, deals: 6 },
  { month: "Jan", revenue: 81150, views: 19500000, deals: 7 },
  { month: "Feb", revenue: 89500, views: 21200000, deals: 8 },
];
