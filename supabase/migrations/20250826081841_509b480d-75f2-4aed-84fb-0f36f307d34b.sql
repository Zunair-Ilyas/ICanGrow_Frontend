-- Insert the standard cannabis cultivation stages
INSERT INTO stages (name, display_name, description, stage_order, default_duration_days, is_active) VALUES
('cloning', 'Cloning', 'Creating genetic copies of mother plants', 1, 14, true),
('vegetative', 'Vegetative Growth', 'Plants focus on growing leaves and stems', 2, 28, true),
('flowering', 'Flowering', 'Plants develop buds and flowers', 3, 56, true),
('harvest', 'Harvest', 'Cutting and collecting mature plants', 4, 1, true),
('drying', 'Drying', 'Removing moisture from harvested material', 5, 7, true),
('cure', 'Curing', 'Controlled aging to improve quality', 6, 21, true),
('packaging', 'Packaging', 'Final processing and packaging for distribution', 7, 3, true)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  stage_order = EXCLUDED.stage_order,
  default_duration_days = EXCLUDED.default_duration_days,
  is_active = EXCLUDED.is_active;

-- Create batch_stages for existing batches
INSERT INTO batch_stages (batch_id, stage_id, status, created_at, updated_at)
SELECT 
  b.id as batch_id,
  s.id as stage_id,
  CASE 
    WHEN s.stage_order = 1 THEN 'active'
    ELSE 'pending'
  END as status,
  now() as created_at,
  now() as updated_at
FROM batches b
CROSS JOIN stages s
WHERE s.is_active = true
ON CONFLICT (batch_id, stage_id) DO NOTHING;