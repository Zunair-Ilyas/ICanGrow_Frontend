-- Add a specific policy for demo user to create strains
CREATE POLICY "Demo user can create strains" ON public.strains
FOR INSERT 
WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid);