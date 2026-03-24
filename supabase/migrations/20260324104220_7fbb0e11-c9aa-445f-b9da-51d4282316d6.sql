
-- Add admin role to enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';

-- Create attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  editor_id uuid NOT NULL REFERENCES public.creators(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  mon boolean NOT NULL DEFAULT false,
  tue boolean NOT NULL DEFAULT false,
  wed boolean NOT NULL DEFAULT false,
  thu boolean NOT NULL DEFAULT false,
  fri boolean NOT NULL DEFAULT false,
  sat boolean NOT NULL DEFAULT false,
  sun boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(editor_id, week_start)
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read attendance" ON public.attendance FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert attendance" ON public.attendance FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update attendance" ON public.attendance FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete attendance" ON public.attendance FOR DELETE TO authenticated USING (true);

-- Add trigger for superadmin assignment on new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created_assign_superadmin
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_superadmin_assignment();

-- Add trigger for profile creation on new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Add update trigger for attendance
CREATE OR REPLACE TRIGGER update_attendance_updated_at
  BEFORE UPDATE ON public.attendance
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add superadmin INSERT/UPDATE/DELETE policies for user_roles
CREATE POLICY "Superadmin can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'superadmin'::app_role));
CREATE POLICY "Superadmin can update roles" ON public.user_roles FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'superadmin'::app_role));
CREATE POLICY "Superadmin can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (has_role(auth.uid(), 'superadmin'::app_role));
