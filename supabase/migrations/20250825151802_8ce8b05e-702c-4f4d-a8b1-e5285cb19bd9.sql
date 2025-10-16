-- Fix foreign key constraints for demo environment
-- Drop all foreign key constraints that reference auth.users and replace with profiles references

-- 1. Drop existing foreign key constraints
ALTER TABLE public.growth_cycles DROP CONSTRAINT IF EXISTS growth_cycles_created_by_fkey;
ALTER TABLE public.batches DROP CONSTRAINT IF EXISTS batches_created_by_fkey;
ALTER TABLE public.daily_logs DROP CONSTRAINT IF EXISTS daily_logs_logged_by_fkey;
ALTER TABLE public.batch_records DROP CONSTRAINT IF EXISTS batch_records_created_by_fkey;
ALTER TABLE public.batch_records DROP CONSTRAINT IF EXISTS batch_records_reviewer_fkey;
ALTER TABLE public.stage_forms DROP CONSTRAINT IF EXISTS stage_forms_completed_by_fkey;

-- 2. Create new foreign key constraints that reference profiles table
ALTER TABLE public.growth_cycles 
ADD CONSTRAINT growth_cycles_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id);

ALTER TABLE public.batches 
ADD CONSTRAINT batches_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id);

ALTER TABLE public.daily_logs 
ADD CONSTRAINT daily_logs_logged_by_fkey 
FOREIGN KEY (logged_by) REFERENCES public.profiles(user_id);

ALTER TABLE public.batch_records 
ADD CONSTRAINT batch_records_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id);

ALTER TABLE public.batch_records 
ADD CONSTRAINT batch_records_reviewer_fkey 
FOREIGN KEY (reviewer) REFERENCES public.profiles(user_id);

ALTER TABLE public.stage_forms 
ADD CONSTRAINT stage_forms_completed_by_fkey 
FOREIGN KEY (completed_by) REFERENCES public.profiles(user_id);

-- 3. Create demo user profile (this should work now since we're not constrained by auth.users)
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