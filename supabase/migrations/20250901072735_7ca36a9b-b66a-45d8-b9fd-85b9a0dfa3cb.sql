-- Fix Security Definer View issues by dropping and recreating views as regular views

-- Drop the existing views that have security issues
DROP VIEW IF EXISTS public.v_batch_daily_summary CASCADE;
DROP VIEW IF EXISTS public.v_batch_yield_analysis CASCADE;
DROP VIEW IF EXISTS public.v_stage_environmental_stats CASCADE;

-- Recreate v_stage_environmental_stats as a regular view (no SECURITY DEFINER)
CREATE VIEW public.v_stage_environmental_stats AS
SELECT 
    dl.batch_id,
    dl.stage_id,
    s.name AS stage_name,
    count(*) AS log_count,
    avg(dl.temperature) AS avg_temperature,
    min(dl.temperature) AS min_temperature,
    max(dl.temperature) AS max_temperature,
    avg(dl.humidity) AS avg_humidity,
    min(dl.humidity) AS min_humidity,
    max(dl.humidity) AS max_humidity,
    avg(dl.co2_level) AS avg_co2,
    avg(dl.ph_level) AS avg_ph,
    min(dl.date) AS first_log_date,
    max(dl.date) AS last_log_date,
    count(
        CASE
            WHEN (dl.date >= (CURRENT_DATE - '7 days'::interval)) THEN 1
            ELSE NULL::integer
        END) AS logs_last_7_days
FROM daily_logs dl
JOIN stages s ON s.id = dl.stage_id
GROUP BY dl.batch_id, dl.stage_id, s.name;

-- Recreate v_batch_daily_summary as a regular view (no SECURITY DEFINER)
CREATE VIEW public.v_batch_daily_summary AS
SELECT 
    b.id AS batch_id,
    b.name AS batch_name,
    b.strain,
    b.plant_count AS current_plant_count,
    COALESCE(first_log.initial_plant_count, b.plant_count) AS initial_plant_count,
    CASE
        WHEN COALESCE(first_log.initial_plant_count, b.plant_count) > 0 
        THEN round(((b.plant_count::numeric / COALESCE(first_log.initial_plant_count, b.plant_count)::numeric) * 100::numeric), 2)
        ELSE 0::numeric
    END AS survival_rate_percent,
    recent_log.last_log_date,
    recent_log.days_since_last_log,
    recent_log.last_temperature,
    recent_log.last_humidity,
    total_logs.total_log_count,
    missing_logs.missing_days_count
FROM batches b
LEFT JOIN (
    SELECT 
        dl1.batch_id,
        dl1.plant_count AS initial_plant_count
    FROM daily_logs dl1
    WHERE dl1.date = (
        SELECT min(dl2.date) 
        FROM daily_logs dl2
        WHERE dl2.batch_id = dl1.batch_id 
        AND dl2.plant_count IS NOT NULL
    )
) first_log ON first_log.batch_id = b.id
LEFT JOIN (
    SELECT 
        daily_logs.batch_id,
        max(daily_logs.date) AS last_log_date,
        (CURRENT_DATE - max(daily_logs.date)) AS days_since_last_log,
        daily_logs.temperature AS last_temperature,
        daily_logs.humidity AS last_humidity
    FROM daily_logs
    WHERE daily_logs.date = (
        SELECT max(dl2.date) 
        FROM daily_logs dl2
        WHERE dl2.batch_id = daily_logs.batch_id
    )
    GROUP BY daily_logs.batch_id, daily_logs.temperature, daily_logs.humidity
) recent_log ON recent_log.batch_id = b.id
LEFT JOIN (
    SELECT 
        daily_logs.batch_id,
        count(*) AS total_log_count
    FROM daily_logs
    GROUP BY daily_logs.batch_id
) total_logs ON total_logs.batch_id = b.id
LEFT JOIN (
    SELECT 
        b_1.id AS batch_id,
        count(*) AS missing_days_count
    FROM batches b_1
    CROSS JOIN LATERAL generate_series(
        GREATEST(b_1.start_date::timestamp, CURRENT_DATE - '30 days'::interval)::date::timestamp,
        CURRENT_DATE::timestamp,
        '1 day'::interval
    ) expected_date(expected_date)
    LEFT JOIN daily_logs dl ON dl.batch_id = b_1.id 
        AND dl.date = expected_date.expected_date::date
    WHERE dl.id IS NULL 
        AND b_1.status = 'active'::batch_status
    GROUP BY b_1.id
) missing_logs ON missing_logs.batch_id = b.id;

-- Recreate v_batch_yield_analysis as a regular view (no SECURITY DEFINER)
CREATE VIEW public.v_batch_yield_analysis AS
SELECT 
    b.id AS batch_id,
    b.name AS batch_name,
    b.strain,
    vbs.initial_plant_count,
    vbs.current_plant_count,
    vbs.survival_rate_percent,
    ves.avg_temperature,
    ves.avg_humidity,
    ves.avg_co2,
    0 AS harvest_weight_grams,
    CASE
        WHEN vbs.current_plant_count > 0 THEN 0
        ELSE 0
    END AS grams_per_plant,
    vbs.total_log_count,
    vbs.missing_days_count
FROM batches b
LEFT JOIN v_batch_daily_summary vbs ON vbs.batch_id = b.id
LEFT JOIN v_stage_environmental_stats ves ON ves.batch_id = b.id 
    AND ves.stage_name = 'Flowering';

-- Grant appropriate permissions to these views
GRANT SELECT ON public.v_stage_environmental_stats TO authenticated;
GRANT SELECT ON public.v_batch_daily_summary TO authenticated;
GRANT SELECT ON public.v_batch_yield_analysis TO authenticated;