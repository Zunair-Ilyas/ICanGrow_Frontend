-- Complete eBR data with smaller weight values to avoid precision overflow

-- Add batch stages for batch 2 (using smaller weights)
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
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid, -- cloning
  'completed',
  '2024-07-05 08:00:00'::timestamp,
  '2024-07-20 17:00:00'::timestamp,
  0.8,
  'Cloning completed with excellent success rate'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid, -- vegetative
  'completed',
  '2024-07-20 08:00:00'::timestamp,
  '2024-08-05 17:00:00'::timestamp,
  1.2,
  'Strong vegetative growth achieved'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  'fd01bc29-fcf8-40e3-ba57-be0a74a84d59'::uuid, -- flowering
  'completed',
  '2024-08-05 08:00:00'::timestamp,
  '2024-08-20 17:00:00'::timestamp,
  2.1,
  'Flowering stage optimal conditions'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '5ec9a62d-4ea2-4eef-9266-c005520ae633'::uuid, -- packaging
  'completed',
  '2024-08-20 08:00:00'::timestamp,
  '2024-08-25 17:00:00'::timestamp,
  1.8,
  'Packaging completed successfully'
);

-- Add batch stages for batch 3 (using smaller weights)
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
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid, -- cloning
  'completed',
  '2024-06-25 08:00:00'::timestamp,
  '2024-07-10 17:00:00'::timestamp,
  0.6,
  'Cloning process completed'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid, -- vegetative
  'completed',
  '2024-07-10 08:00:00'::timestamp,
  '2024-07-28 17:00:00'::timestamp,
  1.0,
  'Vegetative growth on schedule'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  'fd01bc29-fcf8-40e3-ba57-be0a74a84d59'::uuid, -- flowering
  'completed',
  '2024-07-28 08:00:00'::timestamp,
  '2024-08-12 17:00:00'::timestamp,
  1.9,
  'Flowering completed within targets'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '5ec9a62d-4ea2-4eef-9266-c005520ae633'::uuid, -- packaging
  'completed',
  '2024-08-12 08:00:00'::timestamp,
  '2024-08-18 17:00:00'::timestamp,
  1.7,
  'Final packaging completed'
);

-- Add daily logs for all batches
INSERT INTO public.daily_logs (
  id,
  batch_id,
  stage_id,
  stage,
  date,
  temperature,
  humidity,
  co2_level,
  ph_level,
  plant_count,
  observations,
  actions_taken,
  logged_by
) VALUES
-- Batch 1 logs
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
  'cloning',
  '2024-07-05'::date,
  22.5,
  65.0,
  400.0,
  6.2,
  50,
  'Clone roots developing well',
  'Watered clones, adjusted humidity',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid,
  'vegetative',
  '2024-07-20'::date,
  24.0,
  60.0,
  600.0,
  6.0,
  48,
  'Strong vegetative growth observed',
  'Increased nutrients, pruned lower branches',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  'fd01bc29-fcf8-40e3-ba57-be0a74a84d59'::uuid,
  'flowering',
  '2024-08-05'::date,
  22.0,
  50.0,
  800.0,
  6.1,
  48,
  'Flower development progressing well',
  'Switched to flowering nutrients',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
-- Batch 2 logs
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
  'cloning',
  '2024-07-10'::date,
  23.0,
  68.0,
  420.0,
  6.3,
  55,
  'Excellent clone survival rate',
  'Maintained optimal conditions',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440002'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid,
  'vegetative',
  '2024-07-25'::date,
  24.5,
  62.0,
  580.0,
  5.9,
  53,
  'Vigorous growth in all plants',
  'Increased lighting duration',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
-- Batch 3 logs
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
  'cloning',
  '2024-06-30'::date,
  22.0,
  66.0,
  380.0,
  6.4,
  45,
  'Clone establishment successful',
  'Regular monitoring and care',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440003'::uuid,
  '84f5897b-1853-43ae-a9ef-bc2150980da5'::uuid,
  'vegetative',
  '2024-07-15'::date,
  23.5,
  59.0,
  620.0,
  6.1,
  43,
  'Healthy plant development',
  'Nutrient solution adjusted',
  '6781d0d3-d7cd-47aa-9dc7-6a0326b36abc'::uuid
);