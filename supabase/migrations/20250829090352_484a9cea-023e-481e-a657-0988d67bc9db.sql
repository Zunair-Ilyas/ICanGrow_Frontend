-- Fix eBR data loading issues by adding proper sample data and fixing relationships

-- First, let's add proper COA records that link to existing batches
INSERT INTO public.coa_records (
  batch_id, strain, lab_name, test_date, harvest_date,
  thc_percentage, cbd_percentage, terpenes_percentage,
  pesticides_result, mold_result, heavy_metals_result, microbials_result,
  visibility, notes, uploaded_by
) VALUES 
  -- Link to first batch (using the actual batch UUID)
  ((SELECT id::text FROM public.batches LIMIT 1 OFFSET 0), 'Blue Dream', 'CannaLabs Testing', '2024-01-15', '2024-01-10', 22.5, 0.8, 2.3, 'pass', 'pass', 'pass', 'pass', 'internal', 'Premium grade batch', (SELECT user_id FROM public.profiles WHERE role = 'qa_manager' LIMIT 1)),
  -- Link to second batch
  ((SELECT id::text FROM public.batches LIMIT 1 OFFSET 1), 'OG Kush', 'Green Valley Labs', '2024-01-20', '2024-01-18', 24.2, 1.2, 1.8, 'pass', 'pass', 'pass', 'pass', 'internal', 'High potency strain', (SELECT user_id FROM public.profiles WHERE role = 'qa_manager' LIMIT 1)),
  -- Link to third batch  
  ((SELECT id::text FROM public.batches LIMIT 1 OFFSET 2), 'White Widow', 'Cannabis Testing Solutions', '2024-01-25', '2024-01-22', 20.8, 0.5, 2.1, 'pass', 'pass', 'pass', 'pass', 'internal', 'Balanced cannabinoid profile', (SELECT user_id FROM public.profiles WHERE role = 'qa_manager' LIMIT 1))
ON CONFLICT DO NOTHING;

-- Add more eBR signatures for the existing eBR records
INSERT INTO public.ebr_signatures (
  ebr_id, signer_id, signature_type, signature_reason, signature_method
) VALUES
  -- Get existing eBR and add approval signatures
  ((SELECT id FROM public.qms_ebr LIMIT 1 OFFSET 0), (SELECT user_id FROM public.profiles WHERE role = 'qa_manager' LIMIT 1), 'approval', 'Final approval after compliance review', 'password'),
  ((SELECT id FROM public.qms_ebr LIMIT 1 OFFSET 0), (SELECT user_id FROM public.profiles WHERE role = 'cultivation_lead' LIMIT 1), 'review', 'Technical review completed', 'password'),
  ((SELECT id FROM public.qms_ebr LIMIT 1 OFFSET 1), (SELECT user_id FROM public.profiles WHERE role = 'admin' LIMIT 1), 'approval', 'Administrative approval', 'password')
ON CONFLICT DO NOTHING;

-- Add some deviations linked to the batches that have eBRs
INSERT INTO public.deviations (
  title, description, severity, status, reported_by, batch_id, auto_generated
) VALUES
  ('Temperature Spike During Flowering', 'Temperature exceeded 28°C for 2 hours during flowering stage', 'medium', 'resolved', (SELECT user_id FROM public.profiles WHERE role = 'environmental_tech' LIMIT 1), (SELECT batch_id FROM public.qms_ebr LIMIT 1 OFFSET 0), true),
  ('Minor Humidity Fluctuation', 'Humidity dropped to 45% briefly during vegetative stage', 'low', 'resolved', (SELECT user_id FROM public.profiles WHERE role = 'grower' LIMIT 1), (SELECT batch_id FROM public.qms_ebr LIMIT 1 OFFSET 0), true),
  ('Plant Count Variance', 'Slight variance in plant count during transplanting', 'low', 'resolved', (SELECT user_id FROM public.profiles WHERE role = 'grower' LIMIT 1), (SELECT batch_id FROM public.qms_ebr LIMIT 1 OFFSET 1), false)
ON CONFLICT DO NOTHING;