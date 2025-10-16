-- Populate sample SOPs
INSERT INTO public.sops (
  sop_number,
  title,
  description,
  category,
  content,
  version,
  status,
  created_by,
  effective_date,
  review_date
) VALUES 
  (
    'SOP-001',
    'Cultivation Safety Procedures',
    'Standard operating procedures for maintaining safety during cultivation operations',
    'safety',
    'This SOP outlines the essential safety procedures that must be followed during all cultivation activities. All staff must wear appropriate PPE including gloves, safety glasses, and protective clothing. Emergency procedures must be clearly posted and all staff trained on emergency response protocols.',
    '1.0',
    'approved',
    '00000000-0000-4000-8000-000000000001',
    '2024-01-01',
    '2024-07-01'
  ),
  (
    'SOP-002',
    'Environmental Monitoring Protocol',
    'Guidelines for monitoring and maintaining optimal environmental conditions',
    'environmental',
    'This document describes the procedures for monitoring temperature, humidity, CO2 levels, and other environmental parameters. Monitoring must be conducted twice daily and logged in the environmental monitoring system. Any deviations from acceptable ranges must be immediately reported.',
    '1.0',
    'approved',
    '00000000-0000-4000-8000-000000000001',
    '2024-01-01',
    '2024-07-01'
  ),
  (
    'SOP-003',
    'Hygiene Requirements',
    'Personal hygiene and sanitation requirements for all staff',
    'quality',
    'All personnel entering production areas must follow strict hygiene protocols including hand washing, sanitizing, proper attire, and personal cleanliness standards. This SOP details the step-by-step hygiene procedures required before entering any cultivation or processing area.',
    '1.0',
    'approved',
    '00000000-0000-4000-8000-000000000001',
    '2024-01-01',
    '2024-07-01'
  ),
  (
    'SOP-004',
    'Batch Documentation Process',
    'Procedures for maintaining accurate batch records and documentation',
    'administrative',
    'This SOP outlines the requirements for documenting all batch-related activities including daily logs, stage transitions, weight tracking, and deviation reporting. All documentation must be completed in real-time and reviewed by supervisors.',
    '1.2',
    'approved',
    '00000000-0000-4000-8000-000000000001',
    '2024-02-01',
    '2024-08-01'
  ),
  (
    'SOP-005',
    'Equipment Calibration',
    'Procedures for calibrating and maintaining cultivation equipment',
    'quality',
    'Regular calibration of all measurement and monitoring equipment is essential for maintaining product quality and regulatory compliance. This SOP details the calibration schedules, procedures, and documentation requirements for all equipment.',
    '1.0',
    'draft',
    '00000000-0000-4000-8000-000000000001',
    NULL,
    NULL
  );