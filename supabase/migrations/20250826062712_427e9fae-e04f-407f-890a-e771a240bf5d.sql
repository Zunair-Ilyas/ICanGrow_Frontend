-- Create initial batch stages for existing batches
-- This will create the necessary stage structure for stage management

-- First, ensure we have some basic stages in the stages table
INSERT INTO public.stages (name, display_name, stage_order, is_active, default_duration_days) VALUES
  ('cloning', 'Clone/Propagation', 1, true, 14),
  ('vegetative', 'Vegetative Growth', 2, true, 35),
  ('flowering', 'Flowering', 3, true, 60),
  ('harvest', 'Harvest', 4, true, 1),
  ('curing', 'Curing/Drying', 5, true, 14),
  ('packaging', 'Packaging', 6, true, 3)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  stage_order = EXCLUDED.stage_order,
  is_active = EXCLUDED.is_active,
  default_duration_days = EXCLUDED.default_duration_days;

-- Create batch_stages for existing batches that don't have stages yet
INSERT INTO public.batch_stages (batch_id, stage_id, status, started_at, notes)
SELECT 
  b.id as batch_id,
  s.id as stage_id,
  CASE 
    WHEN s.name = b.current_stage::text THEN 'active'
    WHEN s.stage_order < (SELECT stage_order FROM public.stages WHERE name = b.current_stage::text) THEN 'completed'
    ELSE 'pending'
  END as status,
  CASE 
    WHEN s.name = b.current_stage::text OR s.stage_order < (SELECT stage_order FROM public.stages WHERE name = b.current_stage::text) 
    THEN b.start_date::timestamp
    ELSE NULL
  END as started_at,
  'Auto-created from existing batch data' as notes
FROM public.batches b
CROSS JOIN public.stages s
WHERE s.is_active = true
  AND NOT EXISTS (
    SELECT 1 FROM public.batch_stages bs 
    WHERE bs.batch_id = b.id AND bs.stage_id = s.id
  )
ORDER BY b.id, s.stage_order;

-- Update completed stages with completion dates
UPDATE public.batch_stages
SET completed_at = started_at + INTERVAL '1 day'
WHERE status = 'completed' AND completed_at IS NULL;