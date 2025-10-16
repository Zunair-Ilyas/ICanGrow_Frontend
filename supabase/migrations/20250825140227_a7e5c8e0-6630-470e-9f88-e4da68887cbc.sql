-- Allow demo user to view strains they created
CREATE POLICY "Demo user can view strains" ON public.strains
FOR SELECT 
USING (created_by = '00000000-0000-4000-8000-000000000001'::uuid);