-- Fix security issues from previous migration
-- Use CASCADE to drop dependent views properly

-- Drop views with CASCADE to handle dependencies
DROP VIEW IF EXISTS v_batch_yield_analysis CASCADE;
DROP VIEW IF EXISTS v_batch_daily_summary CASCADE;
DROP VIEW IF EXISTS v_stage_environmental_stats CASCADE;

-- Recreate views without SECURITY DEFINER to fix security issues

-- View: Environmental statistics per stage (without SECURITY DEFINER)
CREATE VIEW v_stage_environmental_stats AS
SELECT 
  dl.batch_id,
  dl.stage_id,
  s.name as stage_name,
  COUNT(*) as log_count,
  AVG(dl.temperature) as avg_temperature,
  MIN(dl.temperature) as min_temperature,
  MAX(dl.temperature) as max_temperature,
  AVG(dl.humidity) as avg_humidity,
  MIN(dl.humidity) as min_humidity,
  MAX(dl.humidity) as max_humidity,
  AVG(dl.co2_level) as avg_co2,
  AVG(dl.ph_level) as avg_ph,
  MIN(dl.date) as first_log_date,
  MAX(dl.date) as last_log_date,
  COUNT(CASE WHEN dl.date >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as logs_last_7_days
FROM daily_logs dl
JOIN stages s ON s.id = dl.stage_id
GROUP BY dl.batch_id, dl.stage_id, s.name;

-- View: Batch daily summary with plant counts and survival rates (without SECURITY DEFINER)
CREATE VIEW v_batch_daily_summary AS
SELECT 
  b.id as batch_id,
  b.name as batch_name,
  b.strain,
  b.plant_count as current_plant_count,
  COALESCE(first_log.initial_plant_count, b.plant_count) as initial_plant_count,
  CASE 
    WHEN COALESCE(first_log.initial_plant_count, b.plant_count) > 0 
    THEN ROUND((b.plant_count::numeric / COALESCE(first_log.initial_plant_count, b.plant_count)) * 100, 2)
    ELSE 0 
  END as survival_rate_percent,
  recent_log.last_log_date,
  recent_log.days_since_last_log,
  recent_log.last_temperature,
  recent_log.last_humidity,
  total_logs.total_log_count,
  missing_logs.missing_days_count
FROM batches b
LEFT JOIN (
  SELECT 
    batch_id,
    plant_count as initial_plant_count
  FROM daily_logs dl1
  WHERE date = (
    SELECT MIN(date) 
    FROM daily_logs dl2 
    WHERE dl2.batch_id = dl1.batch_id 
    AND dl2.plant_count IS NOT NULL
  )
) first_log ON first_log.batch_id = b.id
LEFT JOIN (
  SELECT 
    batch_id,
    MAX(date) as last_log_date,
    CURRENT_DATE - MAX(date) as days_since_last_log,
    temperature as last_temperature,
    humidity as last_humidity
  FROM daily_logs
  WHERE date = (
    SELECT MAX(date) 
    FROM daily_logs dl2 
    WHERE dl2.batch_id = daily_logs.batch_id
  )
  GROUP BY batch_id, temperature, humidity
) recent_log ON recent_log.batch_id = b.id
LEFT JOIN (
  SELECT 
    batch_id,
    COUNT(*) as total_log_count
  FROM daily_logs
  GROUP BY batch_id
) total_logs ON total_logs.batch_id = b.id
LEFT JOIN (
  SELECT 
    b.id as batch_id,
    COUNT(*) as missing_days_count
  FROM batches b
  CROSS JOIN generate_series(
    GREATEST(b.start_date, CURRENT_DATE - INTERVAL '30 days')::date,
    CURRENT_DATE::date,
    '1 day'::interval
  ) expected_date
  LEFT JOIN daily_logs dl ON dl.batch_id = b.id AND dl.date = expected_date::date
  WHERE dl.id IS NULL
  AND b.status = 'active'
  GROUP BY b.id
) missing_logs ON missing_logs.batch_id = b.id;

-- View: Batch yield analysis (without SECURITY DEFINER)
CREATE VIEW v_batch_yield_analysis AS
SELECT 
  b.id as batch_id,
  b.name as batch_name,
  b.strain,
  vbs.initial_plant_count,
  vbs.current_plant_count,
  vbs.survival_rate_percent,
  ves.avg_temperature,
  ves.avg_humidity,
  ves.avg_co2,
  0 as harvest_weight_grams,
  CASE 
    WHEN vbs.current_plant_count > 0 
    THEN 0
    ELSE 0 
  END as grams_per_plant,
  vbs.total_log_count,
  vbs.missing_days_count
FROM batches b
LEFT JOIN v_batch_daily_summary vbs ON vbs.batch_id = b.id
LEFT JOIN v_stage_environmental_stats ves ON ves.batch_id = b.id AND ves.stage_name = 'Flowering';

-- Grant permissions for views
GRANT SELECT ON v_stage_environmental_stats TO authenticated;
GRANT SELECT ON v_batch_daily_summary TO authenticated;
GRANT SELECT ON v_batch_yield_analysis TO authenticated;