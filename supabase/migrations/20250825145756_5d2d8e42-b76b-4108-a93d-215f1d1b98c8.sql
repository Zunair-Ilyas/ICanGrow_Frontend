-- Fix growth cycle creation for demo user - handle cascading deletes

-- 1. Clear conflicting data with proper cascade handling
-- First delete related environmental monitoring records
DELETE FROM public.environmental_monitoring 
WHERE batch_id IN (
  SELECT id FROM public.batches 
  WHERE cycle_id IN (
    SELECT id FROM public.growth_cycles 
    WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c'
  )
);

-- Delete related daily logs
DELETE FROM public.daily_logs 
WHERE batch_id IN (
  SELECT id FROM public.batches 
  WHERE cycle_id IN (
    SELECT id FROM public.growth_cycles 
    WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c'
  )
);

-- Delete related batch stages
DELETE FROM public.batch_stages 
WHERE batch_id IN (
  SELECT id FROM public.batches 
  WHERE cycle_id IN (
    SELECT id FROM public.growth_cycles 
    WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c'
  )
);

-- Delete batches
DELETE FROM public.batches 
WHERE cycle_id IN (
  SELECT id FROM public.growth_cycles 
  WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c'
);

-- Delete cycle strains
DELETE FROM public.cycle_strains 
WHERE cycle_id IN (
  SELECT id FROM public.growth_cycles 
  WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c'
);

-- Finally delete growth cycles
DELETE FROM public.growth_cycles 
WHERE created_by = '953196c4-a4ea-480b-95a1-6ddf7fb86b2c';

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