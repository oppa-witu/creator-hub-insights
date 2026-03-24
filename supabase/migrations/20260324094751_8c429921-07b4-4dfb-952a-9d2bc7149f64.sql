
-- Brand Pipeline table
CREATE TABLE public.brand_pipeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name text NOT NULL,
  company_name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Other',
  brand_type text NOT NULL DEFAULT 'local',
  suggest_type text NOT NULL DEFAULT 'sponsor',
  stage text NOT NULL DEFAULT 'prospect',
  budget numeric NOT NULL DEFAULT 0,
  commission_min numeric NOT NULL DEFAULT 0,
  commission_max numeric NOT NULL DEFAULT 0,
  gmv_3m numeric NOT NULL DEFAULT 0,
  contact_name text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  top_products text[] NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '',
  priority text NOT NULL DEFAULT 'medium',
  created_by uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brand_pipeline ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Superadmin can select brand_pipeline" ON public.brand_pipeline
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can insert brand_pipeline" ON public.brand_pipeline
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can update brand_pipeline" ON public.brand_pipeline
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete brand_pipeline" ON public.brand_pipeline
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

-- Brand Pipeline Activity Log
CREATE TABLE public.brand_pipeline_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brand_pipeline(id) ON DELETE CASCADE,
  activity text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brand_pipeline_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Superadmin can select activities" ON public.brand_pipeline_activities
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can insert activities" ON public.brand_pipeline_activities
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmin can delete activities" ON public.brand_pipeline_activities
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));
