-- Add simple batch stages data for eBR testing (using actual stage IDs)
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
-- Stages for batch 1 using actual stage IDs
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
  125.8,
  'Flowering stage with minor temperature variance'
),
(
  gen_random_uuid(),
  '550e8400-e29b-41d4-a716-446655440001'::uuid,
  '5ec9a62d-4ea2-4eef-9266-c005520ae633'::uuid, -- packaging
  'completed',
  '2024-08-15 08:00:00'::timestamp,
  '2024-08-20 17:00:00'::timestamp,
  98.5,
  'Final packaging completed'
);