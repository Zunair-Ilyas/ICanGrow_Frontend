-- Fix eBR data linking by updating COA records and adding sample data

-- First, update existing COA records to use proper UUID batch_ids matching eBR records
UPDATE public.coa_records 
SET batch_id = '550e8400-e29b-41d4-a716-446655440001'::text
WHERE batch_id = 'OG-001';

UPDATE public.coa_records 
SET batch_id = '550e8400-e29b-41d4-a716-446655440002'::text  
WHERE batch_id = 'Sour-Diesel-002';

UPDATE public.coa_records 
SET batch_id = '550e8400-e29b-41d4-a716-446655440003'::text
WHERE batch_id = 'White-Widow-003';

-- Add sample deviations linked to eBR batch records
INSERT INTO public.deviations (
  id,
  title,
  description,
  severity,
  status,
  batch_id,
  reported_by,
  occurred_at,
  resolved_at,
  root_cause,
  corrective_action
) VALUES 
(
  gen_random_uuid(),
  'Temperature Variance in Flowering Stage',
  'Temperature exceeded optimal range during flowering stage monitoring',
  'medium',
  'resolved',
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '550e8400-e29b-41d4-a716-446655440000'::uuid,
  now() - interval '5 days',
  now() - interval '2 days',
  'HVAC system calibration drift detected',
  'Recalibrated HVAC system and implemented daily temperature monitoring'
),
(
  gen_random_uuid(),
  'Plant Count Discrepancy', 
  'Minor discrepancy in plant count during vegetation stage',
  'low',
  'resolved',
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '550e8400-e29b-41d4-a716-446655440000'::uuid,
  now() - interval '8 days',
  now() - interval '6 days',
  'Manual counting error during stage transition',
  'Implemented dual-count verification process'
);

-- Add sample eBR signatures for existing eBR records
INSERT INTO public.ebr_signatures (
  id,
  ebr_id,
  signer_id,
  signature_type,
  signature_reason,
  signature_method,
  signed_at
) VALUES
(
  gen_random_uuid(),
  (SELECT id FROM public.qms_ebr WHERE batch_id = '550e8400-e29b-41d4-a716-446655440001'::uuid LIMIT 1),
  '550e8400-e29b-41d4-a716-446655440000'::uuid,
  'approval',
  'Batch meets all quality standards and compliance requirements',
  'password',
  now() - interval '1 day'
),
(
  gen_random_uuid(), 
  (SELECT id FROM public.qms_ebr WHERE batch_id = '550e8400-e29b-41d4-a716-446655440002'::uuid LIMIT 1),
  '550e8400-e29b-41d4-a716-446655440000'::uuid,
  'approval',
  'Quality review completed - approved for release',
  'password',
  now() - interval '2 days'  
);

-- Update eBR compliance status to reflect the approvals
UPDATE public.qms_ebr 
SET 
  compliance_status = 'approved',
  approved_by = '550e8400-e29b-41d4-a716-446655440000'::uuid,
  approved_at = now() - interval '1 day'
WHERE batch_id = '550e8400-e29b-41d4-a716-446655440001'::uuid;

UPDATE public.qms_ebr 
SET 
  compliance_status = 'approved', 
  approved_by = '550e8400-e29b-41d4-a716-446655440000'::uuid,
  approved_at = now() - interval '2 days'
WHERE batch_id = '550e8400-e29b-41d4-a716-446655440002'::uuid;