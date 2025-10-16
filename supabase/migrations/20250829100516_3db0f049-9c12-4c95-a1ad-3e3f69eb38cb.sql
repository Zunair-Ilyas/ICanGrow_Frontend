-- Add more comprehensive sample data for eBR testing

-- Add more COA records for each eBR batch
INSERT INTO public.coa_records (
  id,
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
  uploaded_by,
  visibility,
  notes
) VALUES
-- More COA records for batch 1
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::text,
  'OG Kush',
  'Green Lab Analytics',
  '2024-08-20'::date,
  '2024-08-15'::date,
  18.5,
  0.8,
  2.3,
  'pass',
  'pass',
  'pass',
  'pass',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid,
  'internal',
  'Potency testing complete - meets standards'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::text,
  'OG Kush',
  'Cannabis Testing Solutions',
  '2024-08-22'::date,
  '2024-08-15'::date,
  19.2,
  0.7,
  2.1,
  'pass',
  'pass',
  'pass',
  'pass',
  '53c27e24-1b3c-410c-9176-c6ec57446a2e'::uuid,
  'internal',
  'Safety testing complete - all parameters pass'
),
-- More COA records for batch 2
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::text,
  'Sour Diesel',
  'Lab Pro Cannabis',
  '2024-08-25'::date,
  '2024-08-20'::date,
  20.1,
  0.5,
  3.2,
  'pass',
  'pass',
  'pass',
  'pass',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid,
  'internal',
  'Full panel testing complete'
),
-- COA record for batch 3
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::text,
  'White Widow',
  'Premium Cannabis Labs',
  '2024-08-28'::date,
  '2024-08-23'::date,
  17.8,
  1.2,
  2.8,
  'pass',
  'pass',
  'pass',
  'pass',
  '53c27e24-1b3c-410c-9176-c6ec57446a2e'::uuid,
  'internal',
  'Comprehensive testing completed'
);

-- Add batch stages for timeline data
INSERT INTO public.batch_stages (
  id,
  batch_id,
  stage_id,
  status,
  started_at,
  completed_at,
  stage_weight,
  notes
) VALUES
-- Stages for batch 1
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Cloning' LIMIT 1),
  'completed',
  '2024-07-01 08:00:00'::timestamp,
  '2024-07-15 17:00:00'::timestamp,
  0.5,
  'Initial cloning stage completed successfully'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Vegetation' LIMIT 1),
  'completed',
  '2024-07-15 08:00:00'::timestamp,
  '2024-08-01 17:00:00'::timestamp,
  15.2,
  'Vegetation growth optimal'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Flowering' LIMIT 1),
  'completed',
  '2024-08-01 08:00:00'::timestamp,
  '2024-08-15 17:00:00'::timestamp,
  125.8,
  'Flowering stage with minor temperature variance'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Packaging' LIMIT 1),
  'completed',
  '2024-08-15 08:00:00'::timestamp,
  '2024-08-20 17:00:00'::timestamp,
  98.5,
  'Final packaging completed'
),
-- Stages for batch 2
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Cloning' LIMIT 1),
  'completed',
  '2024-07-10 08:00:00'::timestamp,
  '2024-07-25 17:00:00'::timestamp,
  0.4,
  'Cloning phase successful'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Vegetation' LIMIT 1),
  'completed',
  '2024-07-25 08:00:00'::timestamp,
  '2024-08-10 17:00:00'::timestamp,
  18.7,
  'Strong vegetative growth'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  (SELECT id FROM public.stages WHERE name = 'Flowering' LIMIT 1),
  'completed',
  '2024-08-10 08:00:00'::timestamp,
  '2024-08-25 17:00:00'::timestamp,
  142.3,
  'Excellent flowering development'
);

-- Add more deviations for better test coverage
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
  'Humidity Fluctuation During Vegetation',
  'Humidity levels varied outside acceptable range during vegetation stage',
  'medium',
  'resolved',
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '53c27e24-1b3c-410c-9176-c6ec57446a2e'::uuid,
  now() - interval '12 days',
  now() - interval '10 days',
  'Environmental control system maintenance required',
  'Performed system maintenance and upgraded sensors'
),
(
  gen_random_uuid(),
  'Minor pH Level Adjustment Required',
  'pH levels slightly outside optimal range detected in nutrient solution',
  'low',
  'resolved',
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid,
  now() - interval '15 days',
  now() - interval '14 days',
  'Automatic pH adjustment system drift',
  'Recalibrated pH adjustment system'
),
(
  gen_random_uuid(),
  'Equipment Maintenance Required',
  'Routine maintenance needed on irrigation system',
  'low',
  'resolved',
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '53c27e24-1b3c-410c-9176-c6ec57446a2e'::uuid,
  now() - interval '7 days',
  now() - interval '5 days',
  'Scheduled maintenance overdue',
  'Completed maintenance and updated schedule'
);