-- Fix growth cycle creation for demo user

-- 1. Clear conflicting data - delete existing growth cycles created by real user ID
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

-- Demo user policies should already exist from previous migration, but ensure they're there
DO $$
BEGIN
  -- Check if demo policies exist, if not create them
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'growth_cycles' 
    AND policyname = 'Demo user can create growth cycles'
  ) THEN
    EXECUTE 'CREATE POLICY "Demo user can create growth cycles" ON public.growth_cycles
    FOR INSERT WITH CHECK (created_by = ''00000000-0000-4000-8000-000000000001''::uuid)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'growth_cycles' 
    AND policyname = 'Demo user can view growth cycles'
  ) THEN
    EXECUTE 'CREATE POLICY "Demo user can view growth cycles" ON public.growth_cycles
    FOR SELECT USING (created_by = ''00000000-0000-4000-8000-000000000001''::uuid)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'growth_cycles' 
    AND policyname = 'Demo user can update growth cycles'
  ) THEN
    EXECUTE 'CREATE POLICY "Demo user can update growth cycles" ON public.growth_cycles
    FOR UPDATE USING (created_by = ''00000000-0000-4000-8000-000000000001''::uuid)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'growth_cycles' 
    AND policyname = 'Demo user can delete growth cycles'
  ) THEN
    EXECUTE 'CREATE POLICY "Demo user can delete growth cycles" ON public.growth_cycles
    FOR DELETE USING (created_by = ''00000000-0000-4000-8000-000000000001''::uuid)';
  END IF;
END
$$;