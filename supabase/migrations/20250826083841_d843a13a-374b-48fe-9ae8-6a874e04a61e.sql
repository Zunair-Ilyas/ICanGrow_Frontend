-- Fix data integrity issues for batch stage management

-- 1. Remove duplicate "drying" stage (keep "drying_curing")
DELETE FROM batch_stages 
WHERE batch_id = '5b0dea9d-d4e9-4d57-b992-760335c36465' 
  AND stage_id = 'ae05005a-6a76-4465-b565-e8192c3dc9c5';

-- 2. Update the daily log to link to the active cloning stage
UPDATE daily_logs 
SET stage_id = '381a1fa4-6b6b-472e-b25d-b8282740ebdc'
WHERE batch_id = '5b0dea9d-d4e9-4d57-b992-760335c36465' 
  AND stage_id IS NULL;