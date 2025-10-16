-- Create demo user profile if it doesn't exist
INSERT INTO public.profiles (
  user_id,
  full_name,
  role,
  facility,
  email_verified,
  status
) VALUES (
  '00000000-0000-4000-8000-000000000001'::uuid,
  'Demo User',
  'admin'::app_role,
  'Demo Facility',
  true,
  'active'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = 'Demo User',
  role = 'admin'::app_role,
  facility = 'Demo Facility',
  email_verified = true,
  status = 'active';