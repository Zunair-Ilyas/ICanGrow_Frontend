-- Fix RLS permissions - policies only, no sample data
CREATE TABLE IF NOT EXISTS public.training_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_program_id UUID REFERENCES public.training_programs(id),
  assigned_to UUID NOT NULL,
  assigned_by UUID NOT NULL,
  assigned_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  completion_date DATE,
  status TEXT DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'overdue')),
  completion_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on training_assignments
ALTER TABLE public.training_assignments ENABLE ROW LEVEL SECURITY;

-- Add comprehensive RLS policies for training_assignments
DROP POLICY IF EXISTS "Users can view their own training assignments" ON public.training_assignments;
CREATE POLICY "Users can view their own training assignments"
ON public.training_assignments
FOR SELECT
USING (auth.uid() = assigned_to OR auth.uid() = assigned_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']));

DROP POLICY IF EXISTS "Admins and trainers can create training assignments" ON public.training_assignments;
CREATE POLICY "Admins and trainers can create training assignments"
ON public.training_assignments
FOR INSERT
WITH CHECK (auth.uid() = assigned_by AND (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']) OR assigned_by = '00000000-0000-4000-8000-000000000001'));

DROP POLICY IF EXISTS "Admins and assignees can update training assignments" ON public.training_assignments;
CREATE POLICY "Admins and assignees can update training assignments"
ON public.training_assignments
FOR UPDATE
USING (auth.uid() = assigned_to OR auth.uid() = assigned_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']) OR assigned_by = '00000000-0000-4000-8000-000000000001');

DROP POLICY IF EXISTS "Admins can delete training assignments" ON public.training_assignments;
CREATE POLICY "Admins can delete training assignments"
ON public.training_assignments
FOR DELETE
USING (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead']) OR assigned_by = '00000000-0000-4000-8000-000000000001');

-- Update QMS records policies to allow demo user
DROP POLICY IF EXISTS "QMS managers can create records" ON public.qms_records;
CREATE POLICY "QMS managers can create records"
ON public.qms_records
FOR INSERT
WITH CHECK (auth.uid() = created_by AND (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']) OR created_by = '00000000-0000-4000-8000-000000000001'));

DROP POLICY IF EXISTS "QMS managers can update records" ON public.qms_records;
CREATE POLICY "QMS managers can update records"
ON public.qms_records
FOR UPDATE
USING (auth.uid() = created_by OR get_user_role() = ANY(ARRAY['admin', 'qa_manager']) OR created_by = '00000000-0000-4000-8000-000000000001');

-- Update CAPA records policies to allow demo user
DROP POLICY IF EXISTS "QA managers can manage CAPA records" ON public.capa_records;
CREATE POLICY "QA managers can manage CAPA records"
ON public.capa_records
FOR ALL
USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']) OR created_by = '00000000-0000-4000-8000-000000000001')
WITH CHECK (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']) OR created_by = '00000000-0000-4000-8000-000000000001');

-- Update SOPs policies to allow demo user operations
DROP POLICY IF EXISTS "Users can create SOPs" ON public.sops;
CREATE POLICY "Users can create SOPs"
ON public.sops
FOR INSERT
WITH CHECK (auth.uid() = created_by OR created_by = '00000000-0000-4000-8000-000000000001');

-- Update training programs policies to allow demo user
DROP POLICY IF EXISTS "Trainers can create training programs" ON public.training_programs;
CREATE POLICY "Trainers can create training programs"
ON public.training_programs
FOR INSERT
WITH CHECK (auth.uid() = created_by OR created_by = '00000000-0000-4000-8000-000000000001');

-- Add trigger for training_assignments updated_at
CREATE OR REPLACE FUNCTION update_training_assignments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_training_assignments_updated_at ON public.training_assignments;
CREATE TRIGGER update_training_assignments_updated_at
BEFORE UPDATE ON public.training_assignments
FOR EACH ROW
EXECUTE FUNCTION update_training_assignments_updated_at();