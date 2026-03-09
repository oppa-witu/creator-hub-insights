
-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', NEW.email),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Now lock down all data tables to require authentication
-- Drop old permissive policies
DROP POLICY IF EXISTS "Allow public read" ON public.creators;
DROP POLICY IF EXISTS "Allow public insert" ON public.creators;
DROP POLICY IF EXISTS "Allow public read" ON public.revenue_entries;
DROP POLICY IF EXISTS "Allow public insert" ON public.revenue_entries;
DROP POLICY IF EXISTS "Allow public read" ON public.brand_deals;
DROP POLICY IF EXISTS "Allow public insert" ON public.brand_deals;
DROP POLICY IF EXISTS "Allow public read" ON public.content_metrics;
DROP POLICY IF EXISTS "Allow public insert" ON public.content_metrics;

-- Authenticated-only policies for creators
CREATE POLICY "Authenticated users can read" ON public.creators FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON public.creators FOR INSERT TO authenticated WITH CHECK (true);

-- Authenticated-only policies for revenue_entries
CREATE POLICY "Authenticated users can read" ON public.revenue_entries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON public.revenue_entries FOR INSERT TO authenticated WITH CHECK (true);

-- Authenticated-only policies for brand_deals
CREATE POLICY "Authenticated users can read" ON public.brand_deals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON public.brand_deals FOR INSERT TO authenticated WITH CHECK (true);

-- Authenticated-only policies for content_metrics
CREATE POLICY "Authenticated users can read" ON public.content_metrics FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert" ON public.content_metrics FOR INSERT TO authenticated WITH CHECK (true);
