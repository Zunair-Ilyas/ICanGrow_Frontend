-- Add sample data for inventory and dispatch system

-- First, let's add some sample COA records for our inventory lots
INSERT INTO public.coa_records (
  id,
  batch_id,
  strain,
  lab_name,
  test_date,
  harvest_date,
  thc_percentage,
  cbd_percentage,
  terpenes_percentage,
  pesticides_result,
  mold_result,
  heavy_metals_result,
  microbials_result,
  uploaded_by,
  created_at,
  updated_at
) VALUES 
  (
    gen_random_uuid(),
    'BATCH-001',
    'OG Kush',
    'Green Lab Analytics',
    '2024-08-15',
    '2024-08-10',
    22.5,
    1.2,
    3.8,
    'pass',
    'pass',
    'pass',
    'pass',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-15 10:00:00+00',
    '2024-08-15 10:00:00+00'
  ),
  (
    gen_random_uuid(),
    'BATCH-002',
    'Blue Dream',
    'Cannabis Testing Solutions',
    '2024-08-20',
    '2024-08-15',
    19.8,
    2.1,
    4.2,
    'pass',
    'pass',
    'pass',
    'pass',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-20 11:30:00+00',
    '2024-08-20 11:30:00+00'
  );

-- Add sample inventory lots
INSERT INTO public.inventory_lots (
  id,
  lot_code,
  batch_id,
  product_type,
  product_name,
  strain,
  stage,
  status,
  facility,
  quantity,
  unit_of_measure,
  expiry_date,
  coa_approved,
  coa_record_id,
  created_by,
  created_at,
  updated_at
) VALUES 
  -- Ready for dispatch lots (packaging + approved)
  (
    gen_random_uuid(),
    'LOT-PKG-001',
    (SELECT id FROM batches LIMIT 1),
    'packaged',
    'OG Kush Premium Flower - 3.5g',
    'OG Kush',
    'packaging',
    'approved',
    'Main Facility',
    50,
    'units',
    '2025-02-15',
    true,
    (SELECT id FROM coa_records WHERE strain = 'OG Kush' LIMIT 1),
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-15 14:00:00+00',
    '2024-08-15 14:00:00+00'
  ),
  (
    gen_random_uuid(),
    'LOT-PKG-002',
    (SELECT id FROM batches LIMIT 1 OFFSET 1),
    'packaged',
    'Blue Dream Premium Flower - 7g',
    'Blue Dream',
    'packaging',
    'approved',
    'Main Facility',
    30,
    'units',
    '2025-02-20',
    true,
    (SELECT id FROM coa_records WHERE strain = 'Blue Dream' LIMIT 1),
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-20 15:30:00+00',
    '2024-08-20 15:30:00+00'
  ),
  
  -- Bulk flower lots in various stages
  (
    gen_random_uuid(),
    'LOT-FLR-001',
    (SELECT id FROM batches LIMIT 1),
    'flower',
    'OG Kush Bulk Flower',
    'OG Kush',
    'cure',
    'available',
    'Curing Room A',
    2500,
    'grams',
    '2025-01-15',
    false,
    NULL,
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-10 12:00:00+00',
    '2024-08-10 12:00:00+00'
  ),
  (
    gen_random_uuid(),
    'LOT-FLR-002',
    (SELECT id FROM batches LIMIT 1 OFFSET 1),
    'flower',
    'Blue Dream Bulk Flower',
    'Blue Dream',
    'harvest',
    'quarantine',
    'Harvest Room B',
    1800,
    'grams',
    '2025-01-20',
    false,
    NULL,
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-16 09:30:00+00',
    '2024-08-16 09:30:00+00'
  ),
  
  -- Trim and oil lots
  (
    gen_random_uuid(),
    'LOT-TRM-001',
    (SELECT id FROM batches LIMIT 1),
    'trim',
    'OG Kush Premium Trim',
    'OG Kush',
    'packaging',
    'approved',
    'Processing Room',
    800,
    'grams',
    '2025-03-01',
    true,
    (SELECT id FROM coa_records WHERE strain = 'OG Kush' LIMIT 1),
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-18 16:45:00+00',
    '2024-08-18 16:45:00+00'
  ),
  (
    gen_random_uuid(),
    'LOT-OIL-001',
    (SELECT id FROM batches LIMIT 1 OFFSET 1),
    'oil',
    'Blue Dream CO2 Extract',
    'Blue Dream',
    'packaging',
    'available',
    'Extraction Lab',
    120,
    'grams',
    '2025-04-15',
    false,
    NULL,
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-22 13:20:00+00',
    '2024-08-22 13:20:00+00'
  );

-- Create stock levels for each lot
INSERT INTO public.stock_levels (
  lot_id,
  facility,
  available_quantity,
  reserved_quantity,
  updated_at
)
SELECT 
  il.id,
  il.facility,
  il.quantity,
  0,
  il.updated_at
FROM public.inventory_lots il;

-- Add some stock movements for history
INSERT INTO public.stock_movements (
  lot_id,
  movement_type,
  quantity,
  unit_of_measure,
  from_facility,
  to_facility,
  reference_type,
  reason,
  performed_by,
  created_at
) VALUES 
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001'),
    'receive',
    50,
    'units',
    NULL,
    'Main Facility',
    'packaging',
    'Initial packaging completion',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-15 14:00:00+00'
  ),
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-FLR-001'),
    'receive',
    2500,
    'grams',
    NULL,
    'Curing Room A',
    'harvest',
    'Harvest completion',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-10 12:00:00+00'
  ),
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-FLR-002'),
    'quarantine',
    1800,
    'grams',
    'Harvest Room B',
    'Harvest Room B',
    'quality_check',
    'Failed initial moisture content check',
    (SELECT user_id FROM profiles WHERE role = 'qa_manager' LIMIT 1),
    '2024-08-16 10:15:00+00'
  );

-- Add sample dispatches
INSERT INTO public.dispatches (
  id,
  client_id,
  origin_facility,
  status,
  carrier,
  driver_name,
  vehicle_info,
  license_plate,
  created_by,
  created_at,
  confirmed_at,
  delivered_at,
  updated_at,
  notes
) VALUES 
  -- Delivered dispatch
  (
    gen_random_uuid(),
    (SELECT id FROM clients WHERE name = 'Sarah Johnson' LIMIT 1),
    'Main Facility',
    'delivered',
    'Green Transport Co.',
    'Mike Rodriguez',
    '2022 Ford Transit',
    'GRN-2024',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-20 09:00:00+00',
    '2024-08-20 10:30:00+00',
    '2024-08-20 15:45:00+00',
    '2024-08-20 15:45:00+00',
    'Delivered successfully. Customer satisfied with quality.'
  ),
  -- Confirmed dispatch ready for delivery
  (
    gen_random_uuid(),
    (SELECT id FROM clients WHERE name = 'Michael Chen' LIMIT 1),
    'Main Facility',
    'confirmed',
    'Fast Logistics',
    'Jennifer Wu',
    '2023 Mercedes Sprinter',
    'FL-5678',
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-23 11:00:00+00',
    '2024-08-23 12:15:00+00',
    NULL,
    '2024-08-23 12:15:00+00',
    'Ready for delivery tomorrow morning.'
  ),
  -- Created dispatch (draft)
  (
    gen_random_uuid(),
    (SELECT id FROM clients WHERE name = 'Emma Rodriguez' LIMIT 1),
    'Main Facility',
    'created',
    NULL,
    NULL,
    NULL,
    NULL,
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-25 14:30:00+00',
    NULL,
    NULL,
    '2024-08-25 14:30:00+00',
    'Preparing large order for Plant & Seed Co.'
  );

-- Add dispatch items for the completed dispatches
INSERT INTO public.dispatch_items (
  dispatch_id,
  lot_id,
  quantity,
  unit_of_measure,
  available_at_selection,
  created_at
) VALUES 
  -- Items for first dispatch (delivered)
  (
    (SELECT id FROM dispatches WHERE status = 'delivered' LIMIT 1),
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001'),
    15,
    'units',
    50,
    '2024-08-20 09:15:00+00'
  ),
  (
    (SELECT id FROM dispatches WHERE status = 'delivered' LIMIT 1),
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-TRM-001'),
    200,
    'grams',
    800,
    '2024-08-20 09:20:00+00'
  ),
  -- Items for second dispatch (confirmed)
  (
    (SELECT id FROM dispatches WHERE status = 'confirmed' LIMIT 1),
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001'),
    20,
    'units',
    35, -- After first dispatch
    '2024-08-23 11:30:00+00'
  ),
  (
    (SELECT id FROM dispatches WHERE status = 'confirmed' LIMIT 1),
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-002'),
    10,
    'units',
    30,
    '2024-08-23 11:35:00+00'
  );

-- Update stock levels to reflect dispatches
UPDATE public.stock_levels 
SET 
  available_quantity = available_quantity - 35,  -- 15 + 20 dispatched
  reserved_quantity = 20,  -- Reserved for confirmed dispatch
  updated_at = '2024-08-23 12:15:00+00'
WHERE lot_id = (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001');

UPDATE public.stock_levels 
SET 
  available_quantity = available_quantity - 200,  -- 200 grams dispatched
  updated_at = '2024-08-20 15:45:00+00'
WHERE lot_id = (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-TRM-001');

UPDATE public.stock_levels 
SET 
  available_quantity = available_quantity - 10,  -- 10 units reserved
  reserved_quantity = 10,  -- Reserved for confirmed dispatch
  updated_at = '2024-08-23 12:15:00+00'
WHERE lot_id = (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-002');

-- Add corresponding stock movements for dispatches
INSERT INTO public.stock_movements (
  lot_id,
  movement_type,
  quantity,
  unit_of_measure,
  from_facility,
  reference_id,
  reference_type,
  reason,
  performed_by,
  created_at
) VALUES 
  -- Movements for delivered dispatch
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001'),
    'dispatch',
    15,
    'units',
    'Main Facility',
    (SELECT id FROM dispatches WHERE status = 'delivered' LIMIT 1),
    'dispatch',
    'Dispatched to Green Leaf Dispensary',
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-20 15:45:00+00'
  ),
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-TRM-001'),
    'dispatch',
    200,
    'grams',
    'Processing Room',
    (SELECT id FROM dispatches WHERE status = 'delivered' LIMIT 1),
    'dispatch',
    'Dispatched to Green Leaf Dispensary',
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-20 15:45:00+00'
  ),
  -- Movements for confirmed dispatch
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-001'),
    'dispatch',
    20,
    'units',
    'Main Facility',
    (SELECT id FROM dispatches WHERE status = 'confirmed' LIMIT 1),
    'dispatch',
    'Dispatched to Bud & Beyond',
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-23 12:15:00+00'
  ),
  (
    (SELECT id FROM inventory_lots WHERE lot_code = 'LOT-PKG-002'),
    'dispatch',
    10,
    'units',
    'Main Facility',
    (SELECT id FROM dispatches WHERE status = 'confirmed' LIMIT 1),
    'dispatch',
    'Dispatched to Bud & Beyond',
    (SELECT user_id FROM profiles WHERE role = 'packaging_dispatch' LIMIT 1),
    '2024-08-23 12:15:00+00'
  );