-- Phase 1: Clean slate - Delete all existing eBR records and related data
DELETE FROM public.ebr_signatures;
DELETE FROM public.batch_releases;
DELETE FROM public.qms_ebr;
DELETE FROM public.batch_records;

-- Phase 2: Create comprehensive eBR records with real supporting data
-- First, let's create proper batch records for existing batches
INSERT INTO public.batch_records (
  batch_id,
  batch_number, 
  strain,
  plant_count,
  dry_weight,
  linked_cycle_id,
  linked_stage_logs,
  linked_environmental_ids,
  linked_deviation_ids,
  linked_coa_ids,
  lab_testing_complete,
  environmental_compliance,
  packaging_complete,
  quality_standards_met,
  regulatory_requirements_met,
  created_by
)
SELECT 
  b.id as batch_id,
  COALESCE(b.batch_id, b.name) as batch_number,
  b.strain,
  b.plant_count,
  COALESCE(
    (SELECT bs.stage_weight 
     FROM batch_stages bs 
     JOIN stages s ON s.id = bs.stage_id 
     WHERE bs.batch_id = b.id AND s.name = 'Packaging' 
     ORDER BY bs.updated_at DESC LIMIT 1), 
    0
  ) as dry_weight,
  b.cycle_id,
  COALESCE(
    ARRAY(SELECT id FROM daily_logs WHERE batch_id = b.id), 
    '{}'::uuid[]
  ) as linked_stage_logs,
  COALESCE(
    ARRAY(SELECT id FROM environmental_monitoring WHERE batch_id = b.id), 
    '{}'::uuid[]
  ) as linked_environmental_ids,
  COALESCE(
    ARRAY(SELECT id FROM deviations WHERE batch_id = b.id), 
    '{}'::uuid[]
  ) as linked_deviation_ids,
  COALESCE(
    ARRAY(SELECT id FROM coa_records WHERE batch_id = b.id::text), 
    '{}'::uuid[]
  ) as linked_coa_ids,
  -- Lab testing complete if COA records exist
  EXISTS(SELECT 1 FROM coa_records WHERE batch_id = b.id::text) as lab_testing_complete,
  -- Environmental compliance if monitoring data exists  
  EXISTS(SELECT 1 FROM environmental_monitoring WHERE batch_id = b.id) as environmental_compliance,
  -- Packaging complete if in packaging/harvest stage
  b.current_stage IN ('packaging', 'harvest') as packaging_complete,
  -- Quality standards met if no high severity unresolved deviations
  NOT EXISTS(
    SELECT 1 FROM deviations 
    WHERE batch_id = b.id AND severity = 'high' AND status != 'resolved'
  ) as quality_standards_met,
  -- Regulatory requirements met if most checks pass
  (
    CASE WHEN EXISTS(SELECT 1 FROM coa_records WHERE batch_id = b.id::text) THEN 1 ELSE 0 END +
    CASE WHEN EXISTS(SELECT 1 FROM environmental_monitoring WHERE batch_id = b.id) THEN 1 ELSE 0 END +
    CASE WHEN b.current_stage IN ('packaging', 'harvest') THEN 1 ELSE 0 END +
    CASE WHEN NOT EXISTS(SELECT 1 FROM deviations WHERE batch_id = b.id AND severity = 'high' AND status != 'resolved') THEN 1 ELSE 0 END
  ) >= 3 as regulatory_requirements_met,
  b.created_by
FROM batches b 
WHERE b.current_stage IN ('packaging', 'harvest', 'flowering', 'vegetative')
ORDER BY b.created_at DESC
LIMIT 3;

-- Phase 3: Create new eBR records based on the batch records
INSERT INTO public.qms_ebr (
  batch_id,
  batch_name,
  strain,
  start_date,
  completion_date,
  current_stage,
  total_plant_count,
  daily_logs_count,
  packaging_complete,
  waste_recorded,
  stage_reviews_complete,
  compliance_score,
  pass_fail_status,
  compliance_status,
  critical_deviations_count,
  environmental_alerts_count,
  failed_hygiene_checks_count,
  created_by
)
SELECT 
  br.batch_id,
  br.batch_number as batch_name,
  br.strain,
  b.start_date,
  CASE 
    WHEN b.current_stage IN ('packaging', 'harvest') THEN b.updated_at::date
    ELSE NULL
  END as completion_date,
  b.current_stage::text,
  br.plant_count as total_plant_count,
  array_length(br.linked_stage_logs, 1) as daily_logs_count,
  br.packaging_complete,
  br.environmental_compliance as waste_recorded,
  br.quality_standards_met as stage_reviews_complete,
  -- Calculate compliance score based on real data
  GREATEST(0.0, 
    100.0 
    - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') * 25.0
    - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'medium' AND status != 'resolved') * 10.0
    - (SELECT COUNT(*) FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) * 5.0
    - CASE WHEN NOT br.lab_testing_complete THEN 15.0 ELSE 0.0 END
    - CASE WHEN NOT br.packaging_complete AND b.current_stage IN ('packaging', 'harvest') THEN 20.0 ELSE 0.0 END
  ) as compliance_score,
  -- Determine pass/fail based on compliance score and critical issues
  CASE 
    WHEN EXISTS(SELECT 1 FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') THEN 'fail'
    WHEN (
      100.0 
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') * 25.0
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'medium' AND status != 'resolved') * 10.0
      - (SELECT COUNT(*) FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) * 5.0
      - CASE WHEN NOT br.lab_testing_complete THEN 15.0 ELSE 0.0 END
      - CASE WHEN NOT br.packaging_complete AND b.current_stage IN ('packaging', 'harvest') THEN 20.0 ELSE 0.0 END
    ) < 70.0 THEN 'fail'
    WHEN (
      100.0 
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') * 25.0
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'medium' AND status != 'resolved') * 10.0
      - (SELECT COUNT(*) FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) * 5.0
      - CASE WHEN NOT br.lab_testing_complete THEN 15.0 ELSE 0.0 END
      - CASE WHEN NOT br.packaging_complete AND b.current_stage IN ('packaging', 'harvest') THEN 20.0 ELSE 0.0 END
    ) < 85.0 THEN 'conditional'
    ELSE 'pass'
  END as pass_fail_status,
  -- Set compliance status based on pass/fail
  CASE 
    WHEN EXISTS(SELECT 1 FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') THEN 'rejected'
    WHEN (
      100.0 
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') * 25.0
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'medium' AND status != 'resolved') * 10.0
      - (SELECT COUNT(*) FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) * 5.0
      - CASE WHEN NOT br.lab_testing_complete THEN 15.0 ELSE 0.0 END
      - CASE WHEN NOT br.packaging_complete AND b.current_stage IN ('packaging', 'harvest') THEN 20.0 ELSE 0.0 END
    ) < 70.0 THEN 'rejected'
    WHEN (
      100.0 
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') * 25.0
      - (SELECT COUNT(*) FROM deviations WHERE batch_id = br.batch_id AND severity = 'medium' AND status != 'resolved') * 10.0
      - (SELECT COUNT(*) FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) * 5.0
      - CASE WHEN NOT br.lab_testing_complete THEN 15.0 ELSE 0.0 END
      - CASE WHEN NOT br.packaging_complete AND b.current_stage IN ('packaging', 'harvest') THEN 20.0 ELSE 0.0 END
    ) < 85.0 THEN 'conditional'
    ELSE 'approved'
  END as compliance_status,
  (SELECT COUNT(*)::integer FROM deviations WHERE batch_id = br.batch_id AND severity = 'high' AND status != 'resolved') as critical_deviations_count,
  (SELECT COUNT(*)::integer FROM environmental_monitoring WHERE batch_id = br.batch_id AND status IN ('alert', 'critical')) as environmental_alerts_count,
  (SELECT COUNT(*)::integer FROM hygiene_checks WHERE linked_batch_id = br.batch_id AND status = 'fail') as failed_hygiene_checks_count,
  br.created_by
FROM batch_records br
JOIN batches b ON b.id = br.batch_id
ORDER BY br.created_at DESC;