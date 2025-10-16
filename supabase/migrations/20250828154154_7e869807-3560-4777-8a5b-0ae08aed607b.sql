-- Insert comprehensive daily logs for batch JB001 (Strawberry Diesel)
-- Batch ID: 3f6c595f-8e96-45b3-8853-1fad89a72ab2
-- Stage ID (Cloning): 381a1fa4-6b6b-472e-b25d-b8282740ebdc
-- Demo User ID: 00000000-0000-4000-8000-000000000001

-- Day 1: August 26, 2025 - Initial cloning setup
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-26',
    '00000000-0000-4000-8000-000000000001'::uuid,
    22.5, 75.0, 450, 6.0, 100,
    'Initial setup complete. 100 fresh cuttings taken from healthy mother plants. All clones showing good structure and color.',
    'Set up propagation dome, configured misting system, applied rooting hormone to all cuttings, labeled trays',
    'None',
    '{"propagation", "setup", "monitoring"}',
    'Cloning batch JB001 initiated. Using established Strawberry Diesel genetics.'
);

-- Day 2: August 27, 2025 - Early monitoring
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-27',
    '00000000-0000-4000-8000-000000000001'::uuid,
    21.8, 78.0, 480, 6.2, 100,
    'Clones looking stable after 24 hours. No wilting observed. Humidity maintaining well in dome environment.',
    'Checked misting system operation, adjusted timer intervals, monitored dome condensation levels',
    'Slight humidity spike to 82% - adjusted ventilation',
    '{"monitoring", "environmental_control"}',
    'First 24-hour check complete. Environmental parameters stabilizing.'
);

-- Day 3: August 28, 2025 - Current day monitoring
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-28',
    '00000000-0000-4000-8000-000000000001'::uuid,
    22.2, 76.5, 465, 6.1, 98,
    'Early signs of root initiation visible on 15-20% of clones. Slight yellowing on 2 specimens - normal stress response. Overall health excellent.',
    'Reduced misting frequency slightly, removed 2 specimens showing signs of damping off, increased air circulation',
    '2 clones removed due to damping off symptoms',
    '{"monitoring", "plant_care", "quality_control"}',
    '48-hour assessment shows positive root development beginning. Maintaining optimal conditions.'
);

-- Additional historical entry: August 26 evening check
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes,
    created_at
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-26',
    '00000000-0000-4000-8000-000000000001'::uuid,
    23.1, 74.0, 420, 5.8, 100,
    'Evening check - all cuttings maintain turgor pressure. No signs of stress. Dome environment stable.',
    'Applied light foliar mist, checked heating mat temperature, verified timer settings',
    'None',
    '{"monitoring", "foliar_care"}',
    'Evening monitoring - 8 hours post-cloning. All parameters within range.',
    '2025-08-26 20:30:00+00'::timestamptz
);

-- August 27 evening entry
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes,
    created_at
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-27',
    '00000000-0000-4000-8000-000000000001'::uuid,
    22.8, 77.2, 495, 6.0, 100,
    'Second day evening assessment. Cuttings showing resilience. Beginning to see slight new growth tips on healthiest specimens.',
    'Adjusted CO2 levels, fine-tuned misting schedule, documented growth progress with photos',
    'None',
    '{"monitoring", "documentation", "environmental_adjustment"}',
    '36-hour mark. Positive indicators for successful rooting phase.',
    '2025-08-27 19:15:00+00'::timestamptz
);

-- Morning check for August 28
INSERT INTO daily_logs (
    batch_id, stage_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level,
    plant_count, observations, actions_taken, issues_raised, activity_types, notes,
    created_at
) VALUES (
    '3f6c595f-8e96-45b3-8853-1fad89a72ab2'::uuid,
    '381a1fa4-6b6b-472e-b25d-b8282740ebdc'::uuid,
    'cloning'::growth_stage,
    '2025-08-28',
    '00000000-0000-4000-8000-000000000001'::uuid,
    21.5, 79.0, 440, 6.3, 98,
    'Morning assessment shows continued positive development. Root primordia clearly visible on 25-30% of clones. No signs of pathogen issues.',
    'Performed detailed visual inspection, adjusted humidity based on overnight readings, calibrated pH meters',
    'Morning temperature slightly low - adjusted heating system',
    '{"monitoring", "equipment_maintenance", "inspection"}',
    'Day 3 morning - excellent progress indicators. Root development ahead of schedule.',
    '2025-08-28 08:30:00+00'::timestamptz
);