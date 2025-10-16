-- Clear any existing QMS records (if needed) and migrate deviations
DELETE FROM public.qms_records WHERE record_type = 'deviation';

-- Reset the sequence/function state for reference number generation
-- by temporarily disabling the trigger
ALTER TABLE public.qms_records DISABLE TRIGGER set_qms_reference_number_trigger;

-- Insert the deviations without auto-generating reference numbers first
INSERT INTO public.qms_records (
  record_type,
  batch_id,
  stage_id,
  title,
  description,
  status,
  severity,
  assigned_to,
  created_by,
  created_at,
  updated_at,
  due_date,
  data
)
SELECT 
  'deviation'::qms_record_type as record_type,
  batch_id,
  stage_id,
  title,
  description,
  CASE 
    WHEN status = 'open' THEN 'open'
    WHEN status = 'in_progress' THEN 'in_progress'  
    WHEN status = 'resolved' THEN 'closed'
    ELSE 'open'
  END::qms_record_status as status,
  CASE 
    WHEN severity = 'low' THEN 'low'
    WHEN severity = 'medium' THEN 'medium'
    WHEN severity = 'high' THEN 'high'
    ELSE 'medium'
  END::qms_severity_level as severity,
  assignee as assigned_to,
  reported_by as created_by,
  created_at,
  updated_at,
  -- Set due date based on severity (high = 24h, medium = 72h, low = 7d)
  CASE 
    WHEN severity = 'high' THEN (created_at + INTERVAL '1 day')::date
    WHEN severity = 'medium' THEN (created_at + INTERVAL '3 days')::date
    ELSE (created_at + INTERVAL '7 days')::date
  END as due_date,
  jsonb_build_object(
    'occurred_at', occurred_at,
    'root_cause', root_cause,
    'corrective_action', corrective_action,
    'preventive_action', preventive_action,
    'auto_generated', auto_generated,
    'category', CASE 
      WHEN description ILIKE '%temperature%' OR description ILIKE '%humidity%' THEN 'Environment'
      WHEN description ILIKE '%pest%' OR description ILIKE '%bug%' THEN 'Pest'
      WHEN auto_generated = true THEN 'Environment'
      ELSE 'Process'
    END
  ) as data
FROM public.deviations;

-- Now update reference numbers manually to avoid conflicts
UPDATE public.qms_records 
SET reference_number = 'DEV-' || LPAD(ROW_NUMBER() OVER (ORDER BY created_at)::TEXT, 4, '0')
WHERE record_type = 'deviation' AND reference_number IS NULL;

-- Re-enable the trigger
ALTER TABLE public.qms_records ENABLE TRIGGER set_qms_reference_number_trigger;