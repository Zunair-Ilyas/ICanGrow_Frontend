-- Migrate deviations with NULL batch_id for those with invalid references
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
  -- Only use batch_id if it exists in batches table, otherwise NULL
  CASE 
    WHEN d.batch_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.batches WHERE id = d.batch_id) 
    THEN d.batch_id 
    ELSE NULL 
  END as batch_id,
  -- Only use stage_id if batch exists
  CASE 
    WHEN d.batch_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.batches WHERE id = d.batch_id) 
    THEN d.stage_id 
    ELSE NULL 
  END as stage_id,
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
FROM public.deviations d;