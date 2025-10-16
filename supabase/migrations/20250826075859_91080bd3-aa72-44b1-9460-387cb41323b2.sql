-- Create batch_stages for existing batch BD001
INSERT INTO batch_stages (batch_id, stage_id, status, started_at, notes)
SELECT 
  '5b0dea9d-d4e9-4d57-b992-760335c36465'::uuid as batch_id,
  s.id as stage_id,
  CASE 
    WHEN s.stage_order = 1 THEN 'active'
    ELSE 'pending'
  END as status,
  CASE 
    WHEN s.stage_order = 1 THEN now()
    ELSE NULL
  END as started_at,
  'Auto-created stage for batch BD001' as notes
FROM stages s
WHERE s.is_active = true
AND NOT EXISTS (
  SELECT 1 FROM batch_stages bs 
  WHERE bs.batch_id = '5b0dea9d-d4e9-4d57-b992-760335c36465'::uuid 
  AND bs.stage_id = s.id
)
ORDER BY s.stage_order;