-- Fix missing foreign key constraints and add sample eBR data

-- Add foreign key constraint between daily_logs.logged_by and profiles.user_id
ALTER TABLE public.daily_logs 
ADD CONSTRAINT daily_logs_logged_by_fkey 
FOREIGN KEY (logged_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Add foreign key constraint between batch_stages.batch_id and batches.id  
ALTER TABLE public.batch_stages 
ADD CONSTRAINT batch_stages_batch_id_fkey 
FOREIGN KEY (batch_id) REFERENCES public.batches(id) ON DELETE CASCADE;

-- Add sample eBR signatures for testing
INSERT INTO public.ebr_signatures (
  ebr_id,
  signer_id, 
  signature_type,
  signature_reason,
  signature_method
) VALUES 
  (
    (SELECT id FROM public.qms_ebr LIMIT 1),
    '00000000-0000-4000-8000-000000000001',
    'approval',
    'eBR approved after compliance review - all requirements met',
    'password'
  );

-- Add sample batch release record
INSERT INTO public.batch_releases (
  batch_id,
  ebr_id,
  released_by,
  quarantine_lifted_at
) VALUES 
  (
    (SELECT batch_id FROM public.qms_ebr LIMIT 1),
    (SELECT id FROM public.qms_ebr LIMIT 1),
    '00000000-0000-4000-8000-000000000001',
    now()
  )
ON CONFLICT DO NOTHING;