-- Generate proper UUIDs for dispatches
WITH dispatch_data AS (
  SELECT 
    gen_random_uuid() as id,
    'DISP-2024-001' as dispatch_number,
    '11111111-1111-1111-1111-111111111111'::uuid as client_id,
    'Facility A' as origin_facility,
    'delivered' as status,
    '00000000-0000-4000-8000-000000000001'::uuid as created_by
  UNION ALL
  SELECT 
    gen_random_uuid(),
    'DISP-2024-002',
    '22222222-2222-2222-2222-222222222222'::uuid,
    'Facility A',
    'confirmed',
    '00000000-0000-4000-8000-000000000001'::uuid
  UNION ALL
  SELECT 
    gen_random_uuid(),
    'DISP-2024-003', 
    '33333333-3333-3333-3333-333333333333'::uuid,
    'Facility B',
    'created',
    '00000000-0000-4000-8000-000000000001'::uuid
)
INSERT INTO dispatches (id, dispatch_number, client_id, origin_facility, status, created_by)
SELECT * FROM dispatch_data;

-- Insert dispatch items with proper structure
INSERT INTO dispatch_items (dispatch_id, lot_id, quantity, unit_of_measure, available_at_selection) 
SELECT 
  d.id,
  'aaaa1111-1111-1111-1111-111111111111'::uuid,
  50,
  'units',
  150
FROM dispatches d WHERE d.dispatch_number = 'DISP-2024-001'
UNION ALL
SELECT 
  d.id,
  'bbbb2222-2222-2222-2222-222222222222'::uuid,
  30,
  'units', 
  200
FROM dispatches d WHERE d.dispatch_number = 'DISP-2024-001'
UNION ALL
SELECT 
  d.id,
  'cccc3333-3333-3333-3333-333333333333'::uuid,
  25,
  'units',
  100
FROM dispatches d WHERE d.dispatch_number = 'DISP-2024-002';