-- Create demo user profile
INSERT INTO public.profiles (
  id,
  user_id, 
  full_name,
  role,
  email_verified,
  status
) VALUES (
  '00000000-0000-4000-8000-000000000001'::uuid,
  '00000000-0000-4000-8000-000000000001'::uuid,
  'Demo User',
  'admin'::app_role,
  true,
  'active'
) ON CONFLICT (user_id) DO NOTHING;

-- Add demo user RLS policies for growth_cycles
CREATE POLICY "Demo user can create growth cycles" ON public.growth_cycles
FOR INSERT 
WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can view growth cycles" ON public.growth_cycles
FOR SELECT 
USING (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can update growth cycles" ON public.growth_cycles
FOR UPDATE 
USING (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can delete growth cycles" ON public.growth_cycles
FOR DELETE 
USING (created_by = '00000000-0000-4000-8000-000000000001'::uuid);