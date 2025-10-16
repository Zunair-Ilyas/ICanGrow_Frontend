-- Temporary RLS policy to allow unauthenticated access for demo purposes
CREATE POLICY "Demo access for eBR records" 
ON public.qms_ebr 
FOR SELECT 
USING (true);

-- Insert mock batches in packaging and harvest stages
INSERT INTO public.batches (id, name, strain, room, current_stage, plant_count, start_date, clone_date, expected_harvest_date, status, progress, created_by, cycle_id) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Batch-PKG-001', 'Purple Kush', 'Room A', 'packaging', 250, '2024-11-01', '2024-11-05', '2025-02-15', 'active', 95, '00000000-0000-4000-8000-000000000001', (SELECT id FROM public.growth_cycles LIMIT 1)),
('550e8400-e29b-41d4-a716-446655440002', 'Batch-HRV-001', 'Blue Dream', 'Room B', 'harvest', 300, '2024-10-15', '2024-10-20', '2025-01-30', 'active', 100, '00000000-0000-4000-8000-000000000001', (SELECT id FROM public.growth_cycles LIMIT 1)),
('550e8400-e29b-41d4-a716-446655440003', 'Batch-PKG-002', 'White Widow', 'Room C', 'packaging', 180, '2024-11-10', '2024-11-15', '2025-02-28', 'active', 90, '00000000-0000-4000-8000-000000000001', (SELECT id FROM public.growth_cycles LIMIT 1));

-- Insert additional eBR records with different statuses
INSERT INTO public.qms_ebr (id, ebr_number, batch_id, batch_name, strain, start_date, completion_date, current_stage, total_plant_count, daily_logs_count, packaging_complete, waste_recorded, stage_reviews_complete, compliance_score, pass_fail_status, compliance_status, critical_deviations_count, environmental_alerts_count, failed_hygiene_checks_count, created_by) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'EBR-0004', '550e8400-e29b-41d4-a716-446655440001', 'Batch-PKG-001', 'Purple Kush', '2024-11-01', '2024-12-15', 'packaging', 250, 45, true, true, true, 92.5, 'pass', 'approved', 0, 1, 0, '00000000-0000-4000-8000-000000000001'),
('660e8400-e29b-41d4-a716-446655440002', 'EBR-0005', '550e8400-e29b-41d4-a716-446655440002', 'Batch-HRV-001', 'Blue Dream', '2024-10-15', '2024-12-20', 'harvest', 300, 58, true, true, false, 78.0, 'conditional', 'conditional', 1, 2, 1, '00000000-0000-4000-8000-000000000001'),
('660e8400-e29b-41d4-a716-446655440003', 'EBR-0006', '550e8400-e29b-41d4-a716-446655440003', 'Batch-PKG-002', 'White Widow', '2024-11-10', NULL, 'packaging', 180, 32, false, true, true, 65.5, 'fail', 'rejected', 2, 3, 2, '00000000-0000-4000-8000-000000000001');

-- Insert some daily logs for the new batches
INSERT INTO public.daily_logs (batch_id, stage, date, logged_by, temperature, humidity, co2_level, ph_level, plant_count, observations, actions_taken, notes) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'packaging', '2024-12-10', '00000000-0000-4000-8000-000000000001', 22.5, 45.0, 1200, 6.2, 250, 'Plants looking healthy, ready for packaging', 'Initiated packaging process', 'All quality checks passed'),
('550e8400-e29b-41d4-a716-446655440001', 'packaging', '2024-12-11', '00000000-0000-4000-8000-000000000001', 23.0, 42.0, 1180, 6.1, 250, 'Packaging progress on track', 'Continued packaging operations', 'No issues observed'),
('550e8400-e29b-41d4-a716-446655440002', 'harvest', '2024-12-15', '00000000-0000-4000-8000-000000000001', 21.0, 40.0, 1100, 6.0, 300, 'Harvest completed successfully', 'Final weight recording', 'Excellent yield quality'),
('550e8400-e29b-41d4-a716-446655440003', 'packaging', '2024-12-12', '00000000-0000-4000-8000-000000000001', 24.0, 48.0, 1300, 6.3, 180, 'Some quality concerns noted', 'Implemented corrective measures', 'Monitoring closely');

-- Insert some deviations for realistic data
INSERT INTO public.deviations (batch_id, title, description, severity, status, reported_by, occurred_at) VALUES
('550e8400-e29b-41d4-a716-446655440002', 'Temperature Spike in Room B', 'Temperature exceeded 25°C for 2 hours during harvest', 'medium', 'resolved', '00000000-0000-4000-8000-000000000001', '2024-12-14 14:30:00'),
('550e8400-e29b-41d4-a716-446655440003', 'Packaging Contamination Risk', 'Potential contamination detected in packaging area', 'high', 'open', '00000000-0000-4000-8000-000000000001', '2024-12-12 09:15:00'),
('550e8400-e29b-41d4-a716-446655440003', 'Plant Count Discrepancy', 'Plant count lower than expected during packaging stage', 'medium', 'investigating', '00000000-0000-4000-8000-000000000001', '2024-12-11 16:00:00');