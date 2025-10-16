-- Phase 1: Core Data Flow Implementation for Daily Logs

-- View: Environmental statistics per stage
CREATE OR REPLACE VIEW v_stage_environmental_stats AS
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

-- View: Batch daily summary with plant counts and survival rates
CREATE OR REPLACE VIEW v_batch_daily_summary AS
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

-- Trigger: Update batch plant count when daily logs are created/updated
CREATE OR REPLACE FUNCTION update_batch_plant_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update batch plant count to the most recent plant count from daily logs
  IF NEW.plant_count IS NOT NULL THEN
    UPDATE batches 
    SET plant_count = NEW.plant_count,
        updated_at = now()
    WHERE id = NEW.batch_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply trigger to daily_logs table
DROP TRIGGER IF EXISTS trigger_update_batch_plant_count ON daily_logs;
CREATE TRIGGER trigger_update_batch_plant_count
  AFTER INSERT OR UPDATE ON daily_logs
  FOR EACH ROW
  WHEN (NEW.plant_count IS NOT NULL)
  EXECUTE FUNCTION update_batch_plant_count();

-- Function: Check for missing daily logs and create deviations
CREATE OR REPLACE FUNCTION check_missing_daily_logs()
RETURNS void AS $$
DECLARE
  batch_record RECORD;
  missing_dates DATE[];
  missing_date DATE;
BEGIN
  -- Check each active batch for missing logs in the last 3 days
  FOR batch_record IN 
    SELECT id, name, created_by
    FROM batches 
    WHERE status = 'active'
    AND start_date <= CURRENT_DATE - INTERVAL '1 day'
  LOOP
    -- Find missing log dates for this batch
    SELECT ARRAY_AGG(expected_date::date) INTO missing_dates
    FROM generate_series(
      GREATEST(batch_record.start_date, CURRENT_DATE - INTERVAL '3 days')::date,
      CURRENT_DATE - INTERVAL '1 day'::date,
      '1 day'::interval
    ) expected_date
    LEFT JOIN daily_logs dl ON dl.batch_id = batch_record.id AND dl.date = expected_date::date
    WHERE dl.id IS NULL;
    
    -- Create deviation for missing logs if any found
    IF array_length(missing_dates, 1) > 0 THEN
      -- Check if deviation already exists for this batch and missing logs
      IF NOT EXISTS (
        SELECT 1 FROM deviations 
        WHERE batch_id = batch_record.id 
        AND title LIKE '%Missing Daily Logs%'
        AND status != 'resolved'
        AND created_at > CURRENT_DATE - INTERVAL '1 day'
      ) THEN
        INSERT INTO deviations (
          title,
          description,
          severity,
          status,
          reported_by,
          batch_id,
          auto_generated
        ) VALUES (
          'Missing Daily Logs - Batch ' || batch_record.name,
          'Daily logs are missing for the following dates: ' || array_to_string(missing_dates, ', ') || 
          '. This may indicate incomplete monitoring and could affect compliance.',
          'medium',
          'open',
          batch_record.created_by,
          true
        );
      END IF;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- View: Batch yield analysis (for future use when harvest data is available)
CREATE OR REPLACE VIEW v_batch_yield_analysis AS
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
  -- Placeholder for harvest weight (to be populated when harvest data is recorded)
  0 as harvest_weight_grams,
  CASE 
    WHEN vbs.current_plant_count > 0 
    THEN 0 -- Will be: harvest_weight_grams / current_plant_count 
    ELSE 0 
  END as grams_per_plant,
  vbs.total_log_count,
  vbs.missing_days_count
FROM batches b
LEFT JOIN v_batch_daily_summary vbs ON vbs.batch_id = b.id
LEFT JOIN v_stage_environmental_stats ves ON ves.batch_id = b.id AND ves.stage_name = 'Flowering';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_daily_logs_batch_date ON daily_logs(batch_id, date);
CREATE INDEX IF NOT EXISTS idx_daily_logs_stage_date ON daily_logs(stage_id, date);

-- Grant permissions for views
GRANT SELECT ON v_stage_environmental_stats TO authenticated;
GRANT SELECT ON v_batch_daily_summary TO authenticated;
GRANT SELECT ON v_batch_yield_analysis TO authenticated;