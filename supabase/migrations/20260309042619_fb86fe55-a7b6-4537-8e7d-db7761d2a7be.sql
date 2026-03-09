
-- Create creators table
CREATE TABLE public.creators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('YouTube', 'TikTok', 'Instagram')),
  followers INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL CHECK (tier IN ('Nano', 'Micro', 'Macro', 'Mega')),
  contract_status TEXT NOT NULL CHECK (contract_status IN ('Active', 'Expired', 'Pending')),
  monthly_revenue NUMERIC NOT NULL DEFAULT 0,
  avatar TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create revenue_entries table
CREATE TABLE public.revenue_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  month TEXT NOT NULL,
  brand_deal NUMERIC NOT NULL DEFAULT 0,
  platform_ads NUMERIC NOT NULL DEFAULT 0,
  other NUMERIC NOT NULL DEFAULT 0,
  total NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create brand_deals table
CREATE TABLE public.brand_deals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  value NUMERIC NOT NULL DEFAULT 0,
  stage TEXT NOT NULL CHECK (stage IN ('Prospecting', 'Pitched', 'Negotiating', 'Closed')),
  date TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create content_metrics table
CREATE TABLE public.content_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('YouTube', 'TikTok', 'Instagram')),
  views INTEGER NOT NULL DEFAULT 0,
  engagement_rate NUMERIC NOT NULL DEFAULT 0,
  posts INTEGER NOT NULL DEFAULT 0,
  month TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_metrics ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access (no auth required for this dashboard)
CREATE POLICY "Allow public read" ON public.creators FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.creators FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read" ON public.revenue_entries FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.revenue_entries FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read" ON public.brand_deals FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.brand_deals FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read" ON public.content_metrics FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.content_metrics FOR INSERT WITH CHECK (true);
