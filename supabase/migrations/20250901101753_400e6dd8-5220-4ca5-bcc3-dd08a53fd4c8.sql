-- Insert sample clients
INSERT INTO clients (id, name, company, license_number, status, email, phone, address, created_by, created_at) VALUES
('11111111-1111-1111-1111-111111111111', 'John Smith', 'Green Valley Cannabis Co', 'LIC-2024-001', 'active', 'john@greenvalley.com', '+1-555-0101', '123 Cannabis St, Denver CO', '00000000-0000-4000-8000-000000000001', now()),
('22222222-2222-2222-2222-222222222222', 'Sarah Johnson', 'Mile High Dispensary', 'LIC-2024-002', 'active', 'sarah@milehigh.com', '+1-555-0102', '456 Hemp Ave, Boulder CO', '00000000-0000-4000-8000-000000000001', now()),
('33333333-3333-3333-3333-333333333333', 'Mike Davis', 'Rocky Mountain Cannabis', 'LIC-2024-003', 'active', 'mike@rockymountain.com', '+1-555-0103', '789 Indica Blvd, Colorado Springs CO', '00000000-0000-4000-8000-000000000001', now()),
('44444444-4444-4444-4444-444444444444', 'Lisa Chen', 'Altitude Cannabis', 'LIC-2024-004', 'active', 'lisa@altitude.com', '+1-555-0104', '321 Sativa Way, Fort Collins CO', '00000000-0000-4000-8000-000000000001', now());

-- Insert sample inventory lots
INSERT INTO inventory_lots (id, lot_code, product_name, strain, stage, status, facility, coa_approved, expiry_date, created_by, created_at) VALUES
('aaaa1111-1111-1111-1111-111111111111', 'LOT-2024-001', 'Premium Flower - Blue Dream', 'Blue Dream', 'packaging', 'approved', 'Facility A', true, '2025-06-01', '00000000-0000-4000-8000-000000000001', now()),
('bbbb2222-2222-2222-2222-222222222222', 'LOT-2024-002', 'Premium Flower - OG Kush', 'OG Kush', 'packaging', 'approved', 'Facility A', true, '2025-05-15', '00000000-0000-4000-8000-000000000001', now()),
('cccc3333-3333-3333-3333-333333333333', 'LOT-2024-003', 'Premium Flower - White Widow', 'White Widow', 'packaging', 'approved', 'Facility B', true, '2025-07-01', '00000000-0000-4000-8000-000000000001', now()),
('dddd4444-4444-4444-4444-444444444444', 'LOT-2024-004', 'Premium Flower - Girl Scout Cookies', 'Girl Scout Cookies', 'packaging', 'approved', 'Facility A', true, '2025-06-15', '00000000-0000-4000-8000-000000000001', now()),
('eeee5555-5555-5555-5555-555555555555', 'LOT-2024-005', 'Premium Flower - Purple Haze', 'Purple Haze', 'packaging', 'approved', 'Facility B', true, '2025-08-01', '00000000-0000-4000-8000-000000000001', now());

-- Insert stock levels for inventory lots
INSERT INTO stock_levels (id, lot_id, available_quantity, reserved_quantity, total_quantity, unit_of_measure, created_by, created_at) VALUES
('stock001-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', 150, 0, 150, 'units', '00000000-0000-4000-8000-000000000001', now()),
('stock002-2222-2222-2222-222222222222', 'bbbb2222-2222-2222-2222-222222222222', 200, 0, 200, 'units', '00000000-0000-4000-8000-000000000001', now()),
('stock003-3333-3333-3333-333333333333', 'cccc3333-3333-3333-3333-333333333333', 100, 0, 100, 'units', '00000000-0000-4000-8000-000000000001', now()),
('stock004-4444-4444-4444-444444444444', 'dddd4444-4444-4444-4444-444444444444', 175, 0, 175, 'units', '00000000-0000-4000-8000-000000000001', now()),
('stock005-5555-5555-5555-555555555555', 'eeee5555-5555-5555-5555-555555555555', 125, 0, 125, 'units', '00000000-0000-4000-8000-000000000001', now());

-- Insert sample dispatches
INSERT INTO dispatches (id, dispatch_number, client_id, origin_facility, status, carrier, driver_name, vehicle_info, license_plate, created_by, created_at, confirmed_at, delivered_at, notes) VALUES
('disp1111-1111-1111-1111-111111111111', 'DISP-2024-001', '11111111-1111-1111-1111-111111111111', 'Facility A', 'delivered', 'FastTrack Logistics', 'Robert Wilson', '2023 Ford Transit Van', 'CO-DISP-001', '00000000-0000-4000-8000-000000000001', now() - interval '5 days', now() - interval '4 days', now() - interval '3 days', 'First delivery completed successfully'),
('disp2222-2222-2222-2222-222222222222', 'DISP-2024-002', '22222222-2222-2222-2222-222222222222', 'Facility A', 'confirmed', 'QuickShip Express', 'Maria Garcia', '2024 Mercedes Sprinter', 'CO-DISP-002', '00000000-0000-4000-8000-000000000001', now() - interval '2 days', now() - interval '1 day', null, 'Ready for delivery tomorrow'),
('disp3333-3333-3333-3333-333333333333', 'DISP-2024-003', '33333333-3333-3333-3333-333333333333', 'Facility B', 'created', null, null, null, null, '00000000-0000-4000-8000-000000000001', now() - interval '1 day', null, null, 'Pending carrier assignment');

-- Insert dispatch items
INSERT INTO dispatch_items (id, dispatch_id, lot_id, quantity, unit_of_measure, available_at_selection, created_at) VALUES
('item1111-1111-1111-1111-111111111111', 'disp1111-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', 50, 'units', 150, now() - interval '5 days'),
('item1112-1111-1111-1111-111111111111', 'disp1111-1111-1111-1111-111111111111', 'bbbb2222-2222-2222-2222-222222222222', 30, 'units', 200, now() - interval '5 days'),
('item2221-2222-2222-2222-222222222222', 'disp2222-2222-2222-2222-222222222222', 'cccc3333-3333-3333-3333-333333333333', 25, 'units', 100, now() - interval '2 days'),
('item2222-2222-2222-2222-222222222222', 'disp2222-2222-2222-2222-222222222222', 'dddd4444-4444-4444-4444-444444444444', 40, 'units', 175, now() - interval '2 days'),
('item3331-3333-3333-3333-333333333333', 'disp3333-3333-3333-3333-333333333333', 'eeee5555-5555-5555-5555-555555555555', 35, 'units', 125, now() - interval '1 day');

-- Create stock movements for completed dispatches
INSERT INTO stock_movements (id, lot_id, movement_type, quantity, unit_of_measure, reference_id, reference_type, reason, performed_by, created_at) VALUES
('move1111-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', 'dispatch', 50, 'units', 'disp1111-1111-1111-1111-111111111111', 'dispatch', 'Dispatched to Green Valley Cannabis Co', '00000000-0000-4000-8000-000000000001', now() - interval '4 days'),
('move1112-1111-1111-1111-111111111111', 'bbbb2222-2222-2222-2222-222222222222', 'dispatch', 30, 'units', 'disp1111-1111-1111-1111-111111111111', 'dispatch', 'Dispatched to Green Valley Cannabis Co', '00000000-0000-4000-8000-000000000001', now() - interval '4 days'),
('move2221-2222-2222-2222-222222222222', 'cccc3333-3333-3333-3333-333333333333', 'dispatch', 25, 'units', 'disp2222-2222-2222-2222-222222222222', 'dispatch', 'Dispatched to Mile High Dispensary', '00000000-0000-4000-8000-000000000001', now() - interval '1 day'),
('move2222-2222-2222-2222-222222222222', 'dddd4444-4444-4444-4444-444444444444', 'dispatch', 40, 'units', 'disp2222-2222-2222-2222-222222222222', 'dispatch', 'Dispatched to Mile High Dispensary', '00000000-0000-4000-8000-000000000001', now() - interval '1 day');

-- Update stock levels to reflect dispatched quantities
UPDATE stock_levels SET available_quantity = 100, reserved_quantity = 50 WHERE lot_id = 'aaaa1111-1111-1111-1111-111111111111';
UPDATE stock_levels SET available_quantity = 170, reserved_quantity = 30 WHERE lot_id = 'bbbb2222-2222-2222-2222-222222222222';
UPDATE stock_levels SET available_quantity = 75, reserved_quantity = 25 WHERE lot_id = 'cccc3333-3333-3333-3333-333333333333';
UPDATE stock_levels SET available_quantity = 135, reserved_quantity = 40 WHERE lot_id = 'dddd4444-4444-4444-4444-444444444444';