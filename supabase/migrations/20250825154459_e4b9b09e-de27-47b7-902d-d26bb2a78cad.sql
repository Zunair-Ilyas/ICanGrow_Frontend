-- Remove profiles table dependency on auth.users for demo environment

-- 1. Drop the profiles foreign key constraint to auth.users
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;

-- 2. Now create the demo user profile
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

-- 3. Now drop and recreate the other foreign key constraints to reference profiles
ALTER TABLE public.growth_cycles DROP CONSTRAINT IF EXISTS growth_cycles_created_by_fkey;
ALTER TABLE public.batches DROP CONSTRAINT IF EXISTS batches_created_by_fkey;
ALTER TABLE public.daily_logs DROP CONSTRAINT IF EXISTS daily_logs_logged_by_fkey;
ALTER TABLE public.batch_records DROP CONSTRAINT IF EXISTS batch_records_created_by_fkey;
ALTER TABLE public.batch_records DROP CONSTRAINT IF EXISTS batch_records_reviewer_fkey;
ALTER TABLE public.stage_forms DROP CONSTRAINT IF EXISTS stage_forms_completed_by_fkey;

-- Create new foreign key constraints that reference profiles table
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