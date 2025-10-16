-- Add batch stages with correct weight precision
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
-- Stages for batch 1 using actual stage IDs and proper weight values
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid, -- cloning
  'completed',
  '2024-07-01 08:00:00'::timestamp,
  '2024-07-15 17:00:00'::timestamp,
  0.5,
  'Initial cloning stage completed successfully'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid, -- vegetative
  'completed',
  '2024-07-15 08:00:00'::timestamp,
  '2024-08-01 17:00:00'::timestamp,
  15.2,
  'Vegetation growth optimal'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  'fd01bc29-fcf8-40e3-ba57-be0a74a84d59'::uuid, -- flowering
  'completed',
  '2024-08-01 08:00:00'::timestamp,
  '2024-08-15 17:00:00'::timestamp,
  89.5,
  'Flowering stage completed'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '5ec9a62d-4ea2-4eef-9266-c005520ae633'::uuid, -- packaging
  'completed',
  '2024-08-15 08:00:00'::timestamp,
  '2024-08-20 17:00:00'::timestamp,
  78.3,
  'Final packaging completed'
);

-- Add more COA records for comprehensive testing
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
);