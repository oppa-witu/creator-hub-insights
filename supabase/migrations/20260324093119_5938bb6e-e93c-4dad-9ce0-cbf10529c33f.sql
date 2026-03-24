
-- Function to auto-assign superadmin role for specific emails on signup
CREATE OR REPLACE FUNCTION public.handle_superadmin_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email IN ('admin@allsandbox.net', 'theorangeceo@gmail.com') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'superadmin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Also assign on existing users via a one-time insert
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'superadmin'::app_role
FROM auth.users
WHERE email IN ('admin@allsandbox.net', 'theorangeceo@gmail.com')
ON CONFLICT (user_id, role) DO NOTHING;

-- Function to get all profiles (for superadmin user picker)
CREATE OR REPLACE FUNCTION public.get_all_profiles()
RETURNS TABLE(user_id UUID, display_name TEXT, avatar_url TEXT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.user_id, p.display_name, p.avatar_url
  FROM public.profiles p
$$;
