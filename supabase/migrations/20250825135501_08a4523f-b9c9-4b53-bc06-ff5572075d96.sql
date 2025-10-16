-- Create a demo user in auth.users (this will be handled by the auth system)
-- We'll insert directly into profiles table with the demo user UUID

-- Insert demo user profile
INSERT INTO public.profiles (
  id,
  user_id, 
  full_name,
  role,
  email_verified,
  status
) VALUES (
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000001',
  'Demo User',
  'admin',
  true,
  'active'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  email_verified = EXCLUDED.email_verified,
  status = EXCLUDED.status;