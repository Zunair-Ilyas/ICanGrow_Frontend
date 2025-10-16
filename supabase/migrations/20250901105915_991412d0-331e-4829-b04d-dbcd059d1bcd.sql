-- Insert dummy COA records with correct visibility values
INSERT INTO public.coa_records (
  batch_id, strain, lab_name, test_date, harvest_date, thc_percentage, cbd_percentage, 
  terpenes_percentage, pesticides_result, mold_result, heavy_metals_result, 
  microbials_result, visibility, notes, uploaded_by
) VALUES
  ('BATCH-001', 'Blue Dream', 'Green Labs Inc.', '2024-01-15', '2024-01-10', 18.5, 0.8, 2.3, 'pass', 'pass', 'pass', 'pass', 'internal', 'All tests within acceptable limits', '00000000-0000-4000-8000-000000000001'),
  ('BATCH-002', 'OG Kush', 'Cannabis Testing Solutions', '2024-01-20', '2024-01-18', 22.1, 1.2, 3.1, 'pass', 'pass', 'pass', 'pass', 'pending', 'Awaiting final review', '00000000-0000-4000-8000-000000000001'),
  ('BATCH-003', 'Purple Haze', 'Green Labs Inc.', '2024-01-25', '2024-01-22', 19.8, 0.6, 2.8, 'pass', 'fail', 'pass', 'pass', 'internal', 'Mold levels exceeded acceptable limits', '00000000-0000-4000-8000-000000000001'),
  ('BATCH-004', 'Sour Diesel', 'Peak Analytics', '2024-02-01', '2024-01-28', 21.3, 0.9, 2.5, 'pass', 'pass', 'pass', 'pass', 'public', 'Excellent quality profile', '00000000-0000-4000-8000-000000000001'),
  ('BATCH-005', 'White Widow', 'Cannabis Testing Solutions', '2024-02-05', '2024-02-02', 20.7, 1.1, 2.9, 'pass', 'pass', 'pass', 'pass', 'internal', 'Internal testing complete', '00000000-0000-4000-8000-000000000001');

-- Create complaints table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_number TEXT NOT NULL,
  complaint_type TEXT NOT NULL DEFAULT 'quality',
  title TEXT NOT NULL,
  description TEXT,
  batch_id TEXT,
  product_name TEXT,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  date_received DATE NOT NULL DEFAULT CURRENT_DATE,
  date_resolved DATE,
  severity TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID,
  investigation_notes TEXT,
  corrective_actions TEXT,
  resolution_notes TEXT,
  recall_required BOOLEAN DEFAULT false,
  recall_initiated_at TIMESTAMP WITH TIME ZONE,
  recall_scope TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on complaints table
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Create policies for complaints
CREATE POLICY "QA managers can manage complaints" ON public.complaints
  FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text]));

CREATE POLICY "Users can view complaints" ON public.complaints
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Insert dummy complaints data
INSERT INTO public.complaints (
  complaint_number, complaint_type, title, description, batch_id, product_name,
  customer_name, customer_email, customer_phone, date_received, severity, status,
  investigation_notes, corrective_actions, recall_required, created_by
) VALUES
  ('COMP-001', 'quality', 'Discoloration in Product', 'Customer reported unusual brown spots on flower', 'BATCH-001', 'Blue Dream Premium', 'John Smith', 'john.smith@email.com', '555-0101', '2024-01-20', 'medium', 'investigating', 'Initial investigation shows possible storage issue', 'Review storage protocols', false, '00000000-0000-4000-8000-000000000001'),
  ('COMP-002', 'contamination', 'Foreign Object Found', 'Customer found small piece of plastic in product', 'BATCH-002', 'OG Kush Select', 'Mary Johnson', 'mary.j@email.com', '555-0102', '2024-01-25', 'high', 'resolved', 'Traced to packaging line contamination', 'Enhanced packaging line inspection implemented', false, '00000000-0000-4000-8000-000000000001'),
  ('COMP-003', 'mislabeling', 'Wrong Strain Label', 'Product labeled as Sativa but appears to be Indica', 'BATCH-004', 'Sour Diesel', 'Robert Davis', 'r.davis@email.com', '555-0103', '2024-02-01', 'medium', 'open', 'Investigating labeling process', null, false, '00000000-0000-4000-8000-000000000001'),
  ('COMP-004', 'quality', 'Excessive Moisture', 'Product appears overly moist, potential mold risk', 'BATCH-003', 'Purple Haze', 'Lisa Wilson', 'lisa.w@email.com', '555-0104', '2024-02-05', 'high', 'resolved', 'Confirmed moisture content exceeded limits', 'Batch recalled, drying process reviewed', true, '00000000-0000-4000-8000-000000000001');

-- Insert dummy validation records
INSERT INTO public.validation_records (
  validation_id, validation_type, title, scope, validation_protocol, acceptance_criteria,
  results_summary, status, performed_by, approved_by, approval_date, next_due_date, created_by
) VALUES
  ('VAL-001', 'process', 'Drying Room Temperature Validation', 'Drying Room A temperature control system', 'Temperature mapping study over 72 hours', 'Temperature must remain 18-22°C with ±1°C variation', 'All 24 monitoring points remained within acceptable range', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-15', '2025-01-15', '00000000-0000-4000-8000-000000000001'),
  ('VAL-002', 'equipment', 'Packaging Scale Calibration', 'Digital scales in packaging area', 'Multi-point calibration using certified weights', 'Accuracy within ±0.1g for all test weights', 'All scales passed calibration within tolerance', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-20', '2024-07-20', '00000000-0000-4000-8000-000000000001'),
  ('VAL-003', 'cleaning', 'Cleaning Procedure Validation', 'Equipment cleaning effectiveness', 'Visual inspection and swab testing post-cleaning', 'No visible residue, swab tests <10 CFU/cm²', 'Currently conducting validation study', 'in_progress', '00000000-0000-4000-8000-000000000001', null, null, null, '00000000-0000-4000-8000-000000000001'),
  ('VAL-004', 'analytical', 'Moisture Content Method', 'Moisture analysis procedure', 'Comparison study with reference method', 'Results within ±2% of reference method', 'Method shows excellent correlation', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-01', '2025-02-01', '00000000-0000-4000-8000-000000000001'),
  ('VAL-005', 'process', 'Curing Process Validation', 'Cannabis curing chamber conditions', 'Monitor humidity, temperature, and airflow over 14 days', 'RH 55-65%, Temp 15-20°C, Air changes 6-12/hour', 'Planning validation protocol', 'planned', '00000000-0000-4000-8000-000000000001', null, null, null, '00000000-0000-4000-8000-000000000001');

-- Create qualification_records table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.qualification_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  qualification_id TEXT NOT NULL,
  qualification_type TEXT NOT NULL DEFAULT 'equipment',
  title TEXT NOT NULL,
  equipment_name TEXT,
  equipment_id TEXT,
  vendor TEXT,
  installation_date DATE,
  qualification_phase TEXT NOT NULL DEFAULT 'IQ',
  scope TEXT,
  acceptance_criteria TEXT,
  results_summary TEXT,
  status TEXT NOT NULL DEFAULT 'planned',
  performed_by UUID,
  approved_by UUID,
  approval_date DATE,
  next_due_date DATE,
  attachments TEXT[],
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on qualification_records
ALTER TABLE public.qualification_records ENABLE ROW LEVEL SECURITY;

-- Create policies for qualification_records
CREATE POLICY "QA managers can manage qualification records" ON public.qualification_records
  FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text]));

CREATE POLICY "Users can view qualification records" ON public.qualification_records
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Insert dummy qualification records
INSERT INTO public.qualification_records (
  qualification_id, qualification_type, title, equipment_name, equipment_id, vendor,
  installation_date, qualification_phase, scope, acceptance_criteria, results_summary,
  status, performed_by, approved_by, approval_date, next_due_date, created_by
) VALUES
  ('QLF-001', 'equipment', 'HVAC System Installation Qualification', 'Climate Control Unit A', 'HVAC-001', 'AirFlow Systems', '2024-01-10', 'IQ', 'Installation documentation review', 'All components installed per specifications', 'Installation verified and documented', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-15', '2027-01-15', '00000000-0000-4000-8000-000000000001'),
  ('QLF-002', 'equipment', 'Packaging Scale Operational Qualification', 'Digital Precision Scale', 'SCALE-003', 'Precision Instruments', '2024-01-18', 'OQ', 'Operational parameter testing', 'Accuracy ±0.1g, repeatability <0.05g', 'All operational tests passed', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-25', '2025-01-25', '00000000-0000-4000-8000-000000000001'),
  ('QLF-003', 'equipment', 'Moisture Analyzer Performance Qualification', 'Halogen Moisture Analyzer', 'MA-002', 'Lab Equipment Co', '2024-02-01', 'PQ', 'Performance under actual use conditions', 'Precision <1% RSD, accuracy within ±0.5%', 'Performance qualification in progress', 'in_progress', '00000000-0000-4000-8000-000000000001', null, null, null, '00000000-0000-4000-8000-000000000001'),
  ('QLF-004', 'facility', 'Clean Room Environmental Qualification', 'Processing Clean Room', 'CR-001', 'CleanSpace Solutions', '2024-01-20', 'EQ', 'Environmental monitoring qualification', 'ISO 14644 Class 8, particle counts <3520000/m³', 'Environmental parameters qualified', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-05', '2025-02-05', '00000000-0000-4000-8000-000000000001');

-- Create cleaning_tasks table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.cleaning_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id TEXT NOT NULL,
  task TEXT NOT NULL,
  room_area TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'daily',
  assigned_to UUID,
  equipment_type TEXT,
  cleaning_agent TEXT,
  procedure_steps TEXT,
  last_completed_date DATE,
  next_due_date DATE,
  status TEXT NOT NULL DEFAULT 'upcoming',
  priority TEXT NOT NULL DEFAULT 'medium',
  estimated_duration INTEGER,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on cleaning_tasks
ALTER TABLE public.cleaning_tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for cleaning_tasks
CREATE POLICY "Authorized roles can manage cleaning tasks" ON public.cleaning_tasks
  FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text, 'environmental_tech'::text]));

CREATE POLICY "Users can view cleaning tasks" ON public.cleaning_tasks
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create cleaning_logs table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.cleaning_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  log_id TEXT NOT NULL,
  task_id UUID NOT NULL,
  completed_by UUID NOT NULL,
  completion_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completion_time TIME NOT NULL DEFAULT CURRENT_TIME,
  actual_duration INTEGER,
  cleaning_agent_used TEXT,
  procedure_followed BOOLEAN DEFAULT true,
  notes TEXT,
  verification_method TEXT,
  verification_result TEXT NOT NULL DEFAULT 'pass',
  attachments TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on cleaning_logs
ALTER TABLE public.cleaning_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for cleaning_logs
CREATE POLICY "Authorized roles can manage cleaning logs" ON public.cleaning_logs
  FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text, 'environmental_tech'::text]));

CREATE POLICY "Users can view cleaning logs" ON public.cleaning_logs
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Insert dummy cleaning tasks
INSERT INTO public.cleaning_tasks (
  task_id, task, room_area, frequency, assigned_to, equipment_type, cleaning_agent,
  procedure_steps, last_completed_date, next_due_date, status, priority, estimated_duration, created_by
) VALUES
  ('CLN-001', 'Daily Surface Sanitization', 'Cultivation Room A', 'daily', '00000000-0000-4000-8000-000000000001', 'work_surfaces', 'Isopropyl Alcohol 70%', '1. Clear all surfaces 2. Spray with sanitizer 3. Wipe with clean cloth 4. Allow to air dry', '2024-02-09', '2024-02-10', 'due_today', 'high', 15, '00000000-0000-4000-8000-000000000001'),
  ('CLN-002', 'Equipment Deep Clean', 'Processing Room B', 'weekly', '00000000-0000-4000-8000-000000000001', 'processing_equipment', 'Multi-Enzyme Cleaner', '1. Disassemble equipment 2. Pre-rinse 3. Apply cleaner 4. Scrub thoroughly 5. Rinse 6. Sanitize 7. Reassemble', '2024-02-05', '2024-02-12', 'upcoming', 'medium', 60, '00000000-0000-4000-8000-000000000001'),
  ('CLN-003', 'HVAC Filter Replacement', 'All Rooms', 'monthly', '00000000-0000-4000-8000-000000000001', 'hvac_system', null, '1. Turn off system 2. Remove old filters 3. Install new filters 4. Check seal 5. Restart system', '2024-01-15', '2024-02-15', 'upcoming', 'high', 30, '00000000-0000-4000-8000-000000000001'),
  ('CLN-004', 'Floor Mopping and Disinfection', 'Packaging Area', 'daily', '00000000-0000-4000-8000-000000000001', 'flooring', 'Quaternary Ammonium Cleaner', '1. Sweep floor 2. Mop with cleaner solution 3. Rinse with clean water 4. Apply disinfectant', '2024-02-08', '2024-02-09', 'overdue', 'high', 20, '00000000-0000-4000-8000-000000000001'),
  ('CLN-005', 'Waste Container Sanitization', 'All Areas', 'daily', '00000000-0000-4000-8000-000000000001', 'waste_containers', 'Bleach Solution', '1. Empty containers 2. Rinse with water 3. Apply bleach solution 4. Scrub 5. Rinse thoroughly 6. Air dry', '2024-02-09', '2024-02-10', 'due_today', 'medium', 25, '00000000-0000-4000-8000-000000000001');

-- Insert dummy cleaning logs
INSERT INTO public.cleaning_logs (
  log_id, task_id, completed_by, completion_date, completion_time, actual_duration,
  cleaning_agent_used, procedure_followed, notes, verification_method, verification_result
) VALUES
  ('LOG-0001', (SELECT id FROM cleaning_tasks WHERE task_id = 'CLN-001'), '00000000-0000-4000-8000-000000000001', '2024-02-09', '08:30:00', 18, 'Isopropyl Alcohol 70%', true, 'All surfaces cleaned thoroughly', 'Visual inspection', 'pass'),
  ('LOG-0002', (SELECT id FROM cleaning_tasks WHERE task_id = 'CLN-002'), '00000000-0000-4000-8000-000000000001', '2024-02-05', '14:15:00', 65, 'Multi-Enzyme Cleaner', true, 'Deep clean completed, equipment reassembled', 'ATP swab test', 'pass'),
  ('LOG-0003', (SELECT id FROM cleaning_tasks WHERE task_id = 'CLN-005'), '00000000-0000-4000-8000-000000000001', '2024-02-09', '16:45:00', 28, 'Bleach Solution', true, 'All waste containers sanitized and dried', 'Visual inspection', 'pass'),
  ('LOG-0004', (SELECT id FROM cleaning_tasks WHERE task_id = 'CLN-001'), '00000000-0000-4000-8000-000000000001', '2024-02-08', '08:25:00', 15, 'Isopropyl Alcohol 70%', true, 'Routine daily cleaning completed', 'Visual inspection', 'pass'),
  ('LOG-0005', (SELECT id FROM cleaning_tasks WHERE task_id = 'CLN-004'), '00000000-0000-4000-8000-000000000001', '2024-02-08', '17:30:00', 22, 'Quaternary Ammonium Cleaner', false, 'Ran out of disinfectant, used backup cleaner', 'Visual inspection', 'conditional');