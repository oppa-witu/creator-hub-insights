
-- Audit log table
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Superadmin can view audit log" ON public.audit_log
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Authenticated can insert audit log" ON public.audit_log
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Add team column to creators
ALTER TABLE public.creators ADD COLUMN team TEXT NOT NULL DEFAULT 'YouTube Long';

-- Add columns to brand_deals for kanban upgrade
ALTER TABLE public.brand_deals 
  ADD COLUMN assigned_to UUID,
  ADD COLUMN notes TEXT DEFAULT '',
  ADD COLUMN deadline TEXT;

-- Update brand_deals stages to new values
UPDATE public.brand_deals SET stage = 'Lead' WHERE stage = 'Prospecting';
UPDATE public.brand_deals SET stage = 'Contacted' WHERE stage = 'Pitched';
UPDATE public.brand_deals SET stage = 'Negotiation' WHERE stage = 'Negotiating';
UPDATE public.brand_deals SET stage = 'Closed Deal' WHERE stage = 'Closed';

-- Add index on audit_log for performance
CREATE INDEX idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_created_at ON public.audit_log(created_at DESC);
