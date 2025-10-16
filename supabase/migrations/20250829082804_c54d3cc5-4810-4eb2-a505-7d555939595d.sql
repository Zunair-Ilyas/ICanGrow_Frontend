-- Add sample COA records
INSERT INTO public.coa_records (
  batch_id,
  strain,
  lab_name,
  test_date,
  harvest_date,
  thc_percentage,
  cbd_percentage,
  terpenes_percentage,
  pesticides_result,
  mold_result,
  heavy_metals_result,
  microbials_result,
  visibility,
  notes,
  uploaded_by
) VALUES 
  ('Batch-001', 'Blue Dream', 'Green Labs Analytics', '2024-01-15', '2024-01-10', 22.5, 1.2, 2.8, 'Pass', 'Pass', 'Pass', 'Pass', 'internal', 'Excellent quality batch with high THC content', '00000000-0000-4000-8000-000000000001'),
  ('Batch-002', 'OG Kush', 'Cannabis Testing Co', '2024-01-20', '2024-01-15', 25.1, 0.8, 3.2, 'Pass', 'Pass', 'Pass', 'Pass', 'internal', 'Premium quality with strong terpene profile', '00000000-0000-4000-8000-000000000001'),
  ('Batch-003', 'Sour Diesel', 'Green Labs Analytics', '2024-01-25', '2024-01-20', 21.8, 1.5, 2.9, 'Pass', 'Pass', 'Pass', 'Pass', 'internal', 'Consistent quality batch meeting all standards', '00000000-0000-4000-8000-000000000001');

-- Add sample validation records
INSERT INTO public.validation_records (
  validation_id,
  validation_type,
  title,
  scope,
  validation_protocol,
  acceptance_criteria,
  results_summary,
  status,
  performed_by,
  approved_by,
  approval_date,
  next_due_date,
  created_by
) VALUES 
  ('VAL-001', 'Equipment', 'HVAC System Validation', 'Grow Room A & B HVAC Performance', 'Temperature and humidity control validation over 72-hour period', 'Temperature: 20-26°C, Humidity: 45-65%, Air changes: 12-15 per hour', 'All parameters within acceptable limits. System maintains stable environment under various load conditions.', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-15', '2025-01-15', '00000000-0000-4000-8000-000000000001'),
  ('VAL-002', 'Process', 'Drying Process Validation', 'Post-harvest drying procedure validation', 'Validation of controlled drying environment and moisture content monitoring', 'Final moisture content: 10-12%, Drying time: 7-14 days, No mold or contamination', 'Process consistently achieves target moisture levels within specified timeframe. No quality issues observed.', 'approved', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-20', '2025-01-20', '00000000-0000-4000-8000-000000000001'),
  ('VAL-003', 'Computer System', 'Environmental Monitoring System', 'Validation of automated environmental data logging system', 'Accuracy and reliability testing of sensor network and data integrity', 'Data accuracy: ±0.5°C for temperature, ±2% RH for humidity, 99.9% uptime', 'System meets all accuracy requirements and demonstrates excellent reliability over validation period.', 'in_progress', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-03-15', '00000000-0000-4000-8000-000000000001');

-- Add sample cleaning records  
INSERT INTO public.cleaning_tasks (
  task_id,
  task,
  room_area,
  frequency,
  assigned_to,
  next_due_date,
  last_completed_date,
  status,
  created_by
) VALUES 
  ('CLN-001', 'Deep clean and sanitize grow room floors', 'Grow Room A', 'weekly', '00000000-0000-4000-8000-000000000001', '2024-02-05', '2024-01-29', 'due_today', '00000000-0000-4000-8000-000000000001'),
  ('CLN-002', 'Clean and calibrate pH meters', 'All Grow Rooms', 'monthly', '00000000-0000-4000-8000-000000000001', '2024-02-15', '2024-01-15', 'upcoming', '00000000-0000-4000-8000-000000000001'),
  ('CLN-003', 'Sanitize harvest equipment and tools', 'Processing Room', 'after_batch', '00000000-0000-4000-8000-000000000001', NULL, '2024-01-25', 'upcoming', '00000000-0000-4000-8000-000000000001');

INSERT INTO public.cleaning_logs (
  log_id,
  task_id,
  completion_date,
  completed_by,
  chemicals_used,
  verification_method,
  results,
  notes
) VALUES 
  ('LOG-001', (SELECT id FROM public.cleaning_tasks WHERE task_id = 'CLN-001'), '2024-01-29', '00000000-0000-4000-8000-000000000001', ARRAY['70% Isopropyl Alcohol', 'Quaternary Ammonium Sanitizer'], 'Visual inspection and ATP swab testing', 'Surfaces clean, ATP readings < 10 RLU', 'All areas thoroughly cleaned and sanitized. No residue observed.'),
  ('LOG-002', (SELECT id FROM public.cleaning_tasks WHERE task_id = 'CLN-002'), '2024-01-15', '00000000-0000-4000-8000-000000000001', ARRAY['pH Calibration Solutions', 'Distilled Water'], 'Calibration verification with standard buffers', 'All meters calibrated within ±0.1 pH units', 'Monthly calibration completed successfully. All equipment functioning properly.'),
  ('LOG-003', (SELECT id FROM public.cleaning_tasks WHERE task_id = 'CLN-003'), '2024-01-25', '00000000-0000-4000-8000-000000000001', ARRAY['Food-grade sanitizer', '70% Ethanol'], 'Visual inspection and residue testing', 'No visible contamination, residue test negative', 'Post-harvest cleaning completed. All equipment sanitized and stored properly.');

-- Add sample complaint records (we need to create a complaints table first)
CREATE TABLE IF NOT EXISTS public.complaints_recalls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'complaint', -- 'complaint' or 'recall'
  title TEXT NOT NULL,
  description TEXT,
  customer_name TEXT,
  customer_contact TEXT,
  product_lot TEXT,
  batch_id TEXT,
  date_received DATE DEFAULT CURRENT_DATE,
  severity TEXT DEFAULT 'low', -- 'low', 'medium', 'high', 'critical'
  status TEXT DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'closed'
  assigned_to UUID,
  root_cause TEXT,
  corrective_action TEXT,
  preventive_action TEXT,
  resolved_date DATE,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.complaints_recalls ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for complaints_recalls
CREATE POLICY "QA managers can manage complaints and recalls" ON public.complaints_recalls
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']))
  WITH CHECK (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

CREATE POLICY "Users can view complaints and recalls" ON public.complaints_recalls
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Add trigger for updated_at
CREATE TRIGGER update_complaints_recalls_updated_at
  BEFORE UPDATE ON public.complaints_recalls
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample complaint data
INSERT INTO public.complaints_recalls (
  complaint_id,
  type,
  title,
  description,
  customer_name,
  customer_contact,
  product_lot,
  batch_id,
  date_received,
  severity,
  status,
  assigned_to,
  root_cause,
  corrective_action,
  created_by
) VALUES 
  ('COMP-001', 'complaint', 'Product moisture content too high', 'Customer reported that the received product had higher than expected moisture content, affecting quality', 'Green Valley Dispensary', 'manager@greenvalley.com', 'LOT-2024-001', 'Batch-001', '2024-01-10', 'medium', 'investigating', '00000000-0000-4000-8000-000000000001', NULL, NULL, '00000000-0000-4000-8000-000000000001'),
  ('COMP-002', 'complaint', 'Packaging damaged during transport', 'Multiple containers arrived with cracked lids, potentially compromising product integrity', 'City Cannabis Co', 'orders@citycannabis.com', 'LOT-2024-002', 'Batch-002', '2024-01-15', 'low', 'resolved', '00000000-0000-4000-8000-000000000001', 'Inadequate packaging for shipping conditions', 'Upgraded to reinforced containers and improved shipping protocols', '00000000-0000-4000-8000-000000000001'),
  ('RECALL-001', 'recall', 'Voluntary recall - Batch contamination detected', 'Routine quality testing detected potential mold contamination in finished product. Voluntary recall initiated as precautionary measure.', NULL, NULL, 'LOT-2024-003', 'Batch-003', '2024-01-20', 'high', 'open', '00000000-0000-4000-8000-000000000001', 'Environmental control failure during curing process', 'Enhanced environmental monitoring and revised curing SOPs implemented', '00000000-0000-4000-8000-000000000001');