-- Fix cycle_strains RLS policy for demo environment
DROP POLICY IF EXISTS "Users can manage cycle strains for their cycles" ON public.cycle_strains;

CREATE POLICY "Users can manage cycle strains for their cycles" 
ON public.cycle_strains 
FOR ALL 
USING (
  EXISTS ( 
    SELECT 1
    FROM public.growth_cycles
    WHERE growth_cycles.id = cycle_strains.growth_cycle_id 
    AND (
      (growth_cycles.created_by = auth.uid()) 
      OR (get_user_role() = ANY (ARRAY['admin'::text, 'cultivation_lead'::text]))
      OR (growth_cycles.created_by = '00000000-0000-4000-8000-000000000001'::uuid)  -- Demo user
    )
  )
)
WITH CHECK (
  EXISTS ( 
    SELECT 1
    FROM public.growth_cycles
    WHERE growth_cycles.id = cycle_strains.growth_cycle_id 
    AND (
      (growth_cycles.created_by = auth.uid()) 
      OR (get_user_role() = ANY (ARRAY['admin'::text, 'cultivation_lead'::text]))
      OR (growth_cycles.created_by = '00000000-0000-4000-8000-000000000001'::uuid)  -- Demo user
    )
  )
);