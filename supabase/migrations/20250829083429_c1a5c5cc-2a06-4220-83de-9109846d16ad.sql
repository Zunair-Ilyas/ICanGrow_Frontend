-- Add sample eBR data for testing (constraints already exist)

-- Add sample eBR signatures for testing
INSERT INTO public.ebr_signatures (
  ebr_id,
  signer_id, 
  signature_type,
  signature_reason,
  signature_method
) 
SELECT 
  id as ebr_id,
  '00000000-0000-4000-8000-000000000001' as signer_id,
  'approval' as signature_type,
  'eBR approved after compliance review - all requirements met' as signature_reason,
  'password' as signature_method
FROM public.qms_ebr 
WHERE NOT EXISTS (
  SELECT 1 FROM public.ebr_signatures WHERE ebr_id = qms_ebr.id
)
LIMIT 1;

-- Add sample batch release record
INSERT INTO public.batch_releases (
  batch_id,
  ebr_id,
  released_by,
  quarantine_lifted_at
) 
SELECT 
  batch_id,
  id as ebr_id,
  '00000000-0000-4000-8000-000000000001' as released_by,
  now() as quarantine_lifted_at
FROM public.qms_ebr 
WHERE NOT EXISTS (
  SELECT 1 FROM public.batch_releases WHERE ebr_id = qms_ebr.id
)
LIMIT 1;