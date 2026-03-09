
-- Add UPDATE and DELETE policies for all data tables (authenticated users only)
CREATE POLICY "Authenticated users can update" ON public.creators FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete" ON public.creators FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can update" ON public.revenue_entries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete" ON public.revenue_entries FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can update" ON public.brand_deals FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete" ON public.brand_deals FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can update" ON public.content_metrics FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete" ON public.content_metrics FOR DELETE TO authenticated USING (true);
