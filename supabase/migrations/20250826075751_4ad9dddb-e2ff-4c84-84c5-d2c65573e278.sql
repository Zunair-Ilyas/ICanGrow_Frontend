-- First, let's check if we have stages
INSERT INTO stages (name, display_name, stage_order, default_duration_days, is_active) VALUES
('cloning', 'Clone/Propagation', 1, 14, true),
('vegetative', 'Vegetative Growth', 2, 28, true),
('flowering', 'Flowering', 3, 56, true),
('harvest', 'Harvest', 4, 7, true),
('drying_curing', 'Drying & Curing', 5, 21, true),
('packaging', 'Packaging', 6, 3, true)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  stage_order = EXCLUDED.stage_order,
  default_duration_days = EXCLUDED.default_duration_days,
  is_active = EXCLUDED.is_active;