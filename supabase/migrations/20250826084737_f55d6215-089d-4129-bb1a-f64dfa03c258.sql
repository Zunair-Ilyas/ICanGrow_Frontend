-- Complete fix for stage progression issue across all batches

-- 1. Remove duplicate "drying" stage globally (keep "drying_curing" at stage_order 5)
DELETE FROM public.stages 
WHERE name = 'drying' AND stage_order = 5 
  AND EXISTS (
    SELECT 1 FROM public.stages 
    WHERE name = 'drying_curing' AND stage_order = 5
  );

-- 2. Create missing batch_stages for all batches that don't have complete stage sets
INSERT INTO public.batch_stages (batch_id, stage_id, status)
SELECT 
  b.id as batch_id,
  s.id as stage_id,
  CASE 
    WHEN s.stage_order = 1 THEN 'active'::text
    ELSE 'pending'::text
  END as status
FROM public.batches b
CROSS JOIN public.stages s
WHERE s.is_active = true
  AND NOT EXISTS (
    SELECT 1 
    FROM public.batch_stages bs 
    WHERE bs.batch_id = b.id AND bs.stage_id = s.id
  )
ORDER BY b.id, s.stage_order;

-- 3. Ensure proper started_at timestamps for active stages
UPDATE public.batch_stages 
SET started_at = COALESCE(started_at, created_at)
WHERE status = 'active' AND started_at IS NULL;