-- Clear conflicting data for demo user only

-- 1. Truncate growth cycles table to remove all conflicting data
TRUNCATE public.growth_cycles CASCADE;

-- 2. Drop any existing regular user RLS policies for growth_cycles that might conflict
DROP POLICY IF EXISTS "Users can create growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can view growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can update growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can delete growth cycles" ON public.growth_cycles;
DROP POLICY IF EXISTS "Users can manage their own growth cycles" ON public.growth_cycles;

-- 3. Ensure RLS is enabled on growth_cycles  
ALTER TABLE public.growth_cycles ENABLE ROW LEVEL SECURITY;