-- Insert sample environmental thresholds for cannabis cultivation
INSERT INTO public.environmental_thresholds (
  parameter,
  stage_name,
  min_value,
  max_value,
  target_value,
  tolerance_percentage,
  is_critical,
  created_by,
  created_at,
  updated_at
) VALUES
-- Cloning stage thresholds
('temperature', 'cloning', 18.0, 26.0, 22.0, 10.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('humidity', 'cloning', 70.0, 90.0, 80.0, 5.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('co2', 'cloning', 800.0, 1200.0, 1000.0, 15.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('ph', 'cloning', 5.5, 6.5, 6.0, 8.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),

-- Vegetative stage thresholds
('temperature', 'vegetative', 20.0, 28.0, 24.0, 10.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('humidity', 'vegetative', 50.0, 70.0, 60.0, 10.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('co2', 'vegetative', 800.0, 1500.0, 1200.0, 20.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('ph', 'vegetative', 5.8, 6.2, 6.0, 5.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),

-- Flowering stage thresholds
('temperature', 'flowering', 18.0, 26.0, 22.0, 8.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('humidity', 'flowering', 40.0, 60.0, 50.0, 10.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('co2', 'flowering', 1000.0, 1600.0, 1300.0, 15.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('ph', 'flowering', 6.0, 6.8, 6.2, 8.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),

-- Drying stage thresholds
('temperature', 'drying', 15.0, 21.0, 18.0, 5.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('humidity', 'drying', 45.0, 65.0, 55.0, 8.0, true, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('co2', 'drying', 400.0, 800.0, 600.0, 25.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),

-- General/default thresholds
('temperature', 'general', 18.0, 28.0, 23.0, 12.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('humidity', 'general', 40.0, 80.0, 60.0, 15.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('co2', 'general', 400.0, 1600.0, 1000.0, 30.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now()),
('ph', 'general', 5.5, 7.0, 6.2, 10.0, false, '00000000-0000-4000-8000-000000000001'::uuid, now(), now());