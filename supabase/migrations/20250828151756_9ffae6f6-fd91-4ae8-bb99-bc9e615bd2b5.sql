-- Fix RLS permissions for training_assignments table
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
CREATE POLICY "Users can view their own training assignments"
ON public.training_assignments
FOR SELECT
USING (auth.uid() = assigned_to OR auth.uid() = assigned_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']));

CREATE POLICY "Admins and trainers can create training assignments"
ON public.training_assignments
FOR INSERT
WITH CHECK (auth.uid() = assigned_by AND (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']) OR assigned_by = '00000000-0000-4000-8000-000000000001'));

CREATE POLICY "Admins and assignees can update training assignments"
ON public.training_assignments
FOR UPDATE
USING (auth.uid() = assigned_to OR auth.uid() = assigned_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']) OR assigned_by = '00000000-0000-4000-8000-000000000001');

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

CREATE TRIGGER update_training_assignments_updated_at
BEFORE UPDATE ON public.training_assignments
FOR EACH ROW
EXECUTE FUNCTION update_training_assignments_updated_at();

-- Insert sample data for training_assignments
INSERT INTO public.training_assignments (training_program_id, assigned_to, assigned_by, due_date, status) VALUES
((SELECT id FROM public.training_programs LIMIT 1), '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', CURRENT_DATE + INTERVAL '30 days', 'assigned'),
((SELECT id FROM public.training_programs LIMIT 1 OFFSET 1), '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', CURRENT_DATE + INTERVAL '14 days', 'in_progress');

-- Insert sample SOPs data
INSERT INTO public.sops (sop_number, title, description, category, content, status, effective_date, created_by) VALUES
('SOP-001', 'Equipment Cleaning and Sanitization', 'Standard procedures for cleaning and sanitizing cultivation equipment', 'Sanitation', 'This SOP outlines the step-by-step process for proper cleaning and sanitization of all cultivation equipment including trays, tools, and growing containers.

SCOPE: This procedure applies to all cultivation equipment used in the growing process.

PROCEDURE:
1. Pre-cleaning inspection and preparation
2. Disassembly of equipment components
3. Initial rinse with clean water
4. Application of approved cleaning solution
5. Scrubbing and mechanical cleaning
6. Final rinse and inspection
7. Sanitization with approved sanitizer
8. Air drying and storage

MATERIALS REQUIRED:
- Approved cleaning solutions
- Clean water source
- Sanitizing solution
- Clean cloths and brushes
- Personal protective equipment', 'approved', CURRENT_DATE - INTERVAL '30 days', '00000000-0000-4000-8000-000000000001'),

('SOP-002', 'Environmental Monitoring', 'Procedures for monitoring and recording environmental conditions', 'Environmental', 'This SOP establishes the requirements for monitoring environmental conditions in the cultivation facility.

SCOPE: Applies to all cultivation areas requiring environmental monitoring.

MONITORING PARAMETERS:
- Temperature (°C)
- Relative Humidity (%)
- CO2 levels (ppm)
- Light intensity (PPFD)

PROCEDURE:
1. Daily calibration check of monitoring equipment
2. Record readings at specified intervals
3. Document any deviations from target ranges
4. Immediate corrective actions for critical deviations
5. Weekly equipment maintenance and verification

ACCEPTANCE CRITERIA:
- Temperature: 20-26°C
- Humidity: 50-70% RH
- CO2: 800-1200 ppm during photoperiod
- Documentation: All readings recorded within 15 minutes of scheduled time', 'approved', CURRENT_DATE - INTERVAL '60 days', '00000000-0000-4000-8000-000000000001'),

('SOP-003', 'Batch Documentation and Record Keeping', 'Requirements for maintaining accurate batch records throughout the cultivation process', 'Documentation', 'This SOP defines the documentation requirements for all cultivation batches.

SCOPE: All cultivation batches from propagation through harvest.

REQUIRED DOCUMENTATION:
- Daily observation logs
- Environmental monitoring records
- Nutrient application records
- Pest and disease monitoring
- Harvest and yield documentation

PROCEDURE:
1. Initialize batch record upon propagation
2. Daily completion of observation logs
3. Real-time recording of all interventions
4. Weekly review and verification of records
5. Final batch record compilation at harvest

RECORD RETENTION:
- Active batch records: Readily accessible
- Completed batch records: Minimum 3 years
- Critical quality records: Minimum 5 years

QUALITY REQUIREMENTS:
- All entries in permanent ink or electronic system
- No erasures or white-out permitted
- Corrections must be lined through with initials and date
- Electronic records must have audit trails', 'draft', NULL, '00000000-0000-4000-8000-000000000001');

-- Insert sample QMS records
INSERT INTO public.qms_records (record_type, title, description, status, created_by) VALUES
('process', 'Cultivation Process Validation', 'Validation of the complete cultivation process from propagation to harvest', 'active', '00000000-0000-4000-8000-000000000001'),
('document', 'Quality Manual v2.1', 'Updated quality management system manual incorporating new regulatory requirements', 'approved', '00000000-0000-4000-8000-000000000001'),
('audit', 'Internal Quality Audit - Q1 2024', 'Quarterly internal audit of quality management system implementation', 'completed', '00000000-0000-4000-8000-000000000001');

-- Insert sample CAPA records
INSERT INTO public.capa_records (capa_type, title, description, status, priority, assigned_to, target_completion_date, created_by) VALUES
('corrective', 'Temperature Deviation Response', 'Corrective action plan for addressing recurring temperature fluctuations in Veg Room 2', 'open', 'high', '00000000-0000-4000-8000-000000000001', CURRENT_DATE + INTERVAL '15 days', '00000000-0000-4000-8000-000000000001'),
('preventive', 'Equipment Maintenance Enhancement', 'Preventive action to improve equipment reliability and reduce unplanned downtime', 'in_progress', 'medium', '00000000-0000-4000-8000-000000000001', CURRENT_DATE + INTERVAL '30 days', '00000000-0000-4000-8000-000000000001');