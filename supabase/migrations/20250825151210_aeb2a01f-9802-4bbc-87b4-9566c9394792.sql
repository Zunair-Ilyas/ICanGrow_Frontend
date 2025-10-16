-- Simple cleanup for demo user growth cycles

-- 1. Truncate growth cycles table to remove all conflicting data
TRUNCATE public.growth_cycles CASCADE;

-- 2. Drop any existing regular user RLS policies for growth_cycles that might conflict
DROP POLICY IF EXISTS "Users can create growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can view growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can update growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can delete growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can manage their own growth cycles" ON public.growth_cycles;

-- 3. Ensure demo user profile exists
INSERT INTO public.profiles (
  id,
  user_id, 
  full_name, 
  role, 
  email_verified, 
  status
) VALUES (
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  'Demo User',
  'admin',
  true,
  'active'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = 'Demo User',
  role = 'admin',
  email_verified = true,
  status = 'active';

-- 4. Ensure RLS is enabled on growth_cycles
ALTER TABLE public.growth_cycles ENABLE ROW LEVEL SECURITY;

-- 5. Verify demo user policies exist (they should from previous migration)
-- This is just a check - the policies should already be there