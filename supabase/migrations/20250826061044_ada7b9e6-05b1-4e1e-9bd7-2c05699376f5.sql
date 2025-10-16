-- Update batches RLS policies to handle demo user scenario
-- Drop existing policies first
DROP POLICY IF EXISTS "Users can create batches" ON public.batches;
DROP POLICY IF EXISTS "Users can update batches they created" ON public.batches; 
DROP POLICY IF EXISTS "Users can delete batches they created" ON public.batches;
DROP POLICY IF EXISTS "Role-based batch access" ON public.batches;

-- Create new policies that handle demo user
CREATE POLICY "Users can create batches" 
ON public.batches 
FOR INSERT 
WITH CHECK (
  (auth.uid() = created_by) OR 
  (created_by = '00000000-0000-4000-8000-000000000001'::uuid)
);

CREATE POLICY "Users can update batches they created"
ON public.batches
FOR UPDATE
USING (
  (auth.uid() = created_by) OR 
  (created_by = '00000000-0000-4000-8000-000000000001'::uuid)
);

CREATE POLICY "Users can delete batches they created"
ON public.batches
FOR DELETE
USING (
  (auth.uid() = created_by) OR 
  (created_by = '00000000-0000-4000-8000-000000000001'::uuid)
);

CREATE POLICY "Role-based batch access"
ON public.batches
FOR SELECT
USING (
  (get_user_role() = ANY (ARRAY['admin'::text, 'cultivation_lead'::text, 'qa_manager'::text])) OR
  ((get_user_role() = 'grower'::text) AND (EXISTS (
    SELECT 1 FROM user_batch_assignments 
    WHERE user_batch_assignments.batch_id = batches.id 
      AND user_batch_assignments.user_id = auth.uid() 
      AND user_batch_assignments.is_active = true
  ))) OR
  ((get_user_role() = 'packaging_dispatch'::text) AND (current_stage = ANY (ARRAY['packaging'::growth_stage, 'harvest'::growth_stage]))) OR
  (get_user_role() = 'environmental_tech'::text) OR
  (created_by = '00000000-0000-4000-8000-000000000001'::uuid)
);