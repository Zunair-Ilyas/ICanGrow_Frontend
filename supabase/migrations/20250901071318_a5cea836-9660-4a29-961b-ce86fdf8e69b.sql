-- Create missing batch_stages records for existing batches
-- First, let's get the stages and create batch_stages for each batch

-- Insert batch_stages for existing batches
INSERT INTO public.batch_stages (batch_id, stage_id, status, started_at, completed_at, stage_weight, notes)
SELECT 
  b.id as batch_id,
  s.id as stage_id,
  CASE 
    WHEN s.stage_order <= 4 THEN 'completed'
    WHEN s.stage_order = 5 THEN 'active'
    ELSE 'pending'
  END as status,
  CASE 
    WHEN s.stage_order <= 4 THEN b.start_date + (s.stage_order - 1) * INTERVAL '15 days'
    WHEN s.stage_order = 5 THEN b.start_date + 60 * INTERVAL '1 day'
    ELSE NULL
  END as started_at,
  CASE 
    WHEN s.stage_order <= 4 THEN b.start_date + s.stage_order * INTERVAL '15 days'
    ELSE NULL
  END as completed_at,
  CASE 
    WHEN s.stage_order = 1 THEN 0.5 -- Cloning
    WHEN s.stage_order = 2 THEN 2.0 -- Vegetative
    WHEN s.stage_order = 3 THEN 8.5 -- Flowering
    WHEN s.stage_order = 4 THEN 6.2 -- Harvest
    WHEN s.stage_order = 5 THEN 5.8 -- Drying
    ELSE NULL
  END as stage_weight,
  'Automatically generated stage progression data' as notes
FROM public.batches b
CROSS JOIN public.stages s
WHERE s.is_active = true
  AND NOT EXISTS (
    SELECT 1 FROM public.batch_stages bs 
    WHERE bs.batch_id = b.id AND bs.stage_id = s.id
  )
ORDER BY b.id, s.stage_order;

-- Create electronic signatures for approved EBRs
INSERT INTO public.ebr_signatures (ebr_id, signer_id, signature_type, signature_reason, signature_method, ip_address, user_agent)
SELECT 
  e.id as ebr_id,
  p.user_id as signer_id,
  'approval' as signature_type,
  'EBR approved for batch release - all compliance requirements met' as signature_reason,
  'password' as signature_method,
  '192.168.1.100'::inet as ip_address,
  'EBR System v1.0' as user_agent
FROM public.qms_ebr e
CROSS JOIN public.profiles p
WHERE e.compliance_status = 'approved'
  AND p.role IN ('qa_manager', 'cultivation_lead')
  AND NOT EXISTS (
    SELECT 1 FROM public.ebr_signatures es 
    WHERE es.ebr_id = e.id AND es.signer_id = p.user_id
  )
LIMIT 6; -- 2 signatures per EBR (qa_manager + cultivation_lead)

-- Create environmental monitoring records for stages
INSERT INTO public.environmental_monitoring (batch_id, stage_id, room_name, temperature, humidity, co2_level, ph_level, status, logged_by, notes)
SELECT 
  bs.batch_id,
  bs.stage_id,
  b.room as room_name,
  CASE 
    WHEN s.name = 'Cloning' THEN 22.5
    WHEN s.name = 'Vegetative' THEN 24.0
    WHEN s.name = 'Flowering' THEN 21.5
    WHEN s.name = 'Harvest' THEN 20.0
    WHEN s.name = 'Drying' THEN 18.5
    ELSE 22.0
  END as temperature,
  CASE 
    WHEN s.name = 'Cloning' THEN 75.0
    WHEN s.name = 'Vegetative' THEN 65.0
    WHEN s.name = 'Flowering' THEN 50.0
    WHEN s.name = 'Harvest' THEN 45.0
    WHEN s.name = 'Drying' THEN 55.0
    ELSE 60.0
  END as humidity,
  CASE 
    WHEN s.name IN ('Vegetative', 'Flowering') THEN 1200.0
    ELSE 800.0
  END as co2_level,
  6.2 as ph_level,
  'normal' as status,
  b.created_by as logged_by,
  'Environmental parameters within optimal range for ' || s.name || ' stage' as notes
FROM public.batch_stages bs
JOIN public.batches b ON b.id = bs.batch_id
JOIN public.stages s ON s.id = bs.stage_id
WHERE bs.status = 'completed'
  AND NOT EXISTS (
    SELECT 1 FROM public.environmental_monitoring em 
    WHERE em.batch_id = bs.batch_id AND em.stage_id = bs.stage_id
  )
LIMIT 15;

-- Update existing deviations to link to appropriate stages
UPDATE public.deviations 
SET stage_id = (
  SELECT bs.stage_id 
  FROM public.batch_stages bs 
  JOIN public.stages s ON s.id = bs.stage_id
  WHERE bs.batch_id = deviations.batch_id 
    AND s.name = 'Flowering'
  LIMIT 1
)
WHERE stage_id IS NULL AND batch_id IS NOT NULL;