-- Create missing batch_stages records for batch '3f6c595f-8e96-45b3-8853-1fad89a72ab2'

INSERT INTO public.batch_stages (batch_id, stage_id, status, started_at, notes)
VALUES 
  -- Cloning stage (currently active based on daily logs)
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', '381a1fa4-6b6b-472e-b25d-b8282740ebdc', 'active', '2025-08-26 00:00:00+00', 'Cloning initiated with 100 cuttings'),
  
  -- Other stages (pending)
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', '84f5897b-1853-43ae-a9ef-bc2150980da5', 'pending', null, null),
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', 'fd01bc29-fcf8-40e3-ba57-be0a74a84d59', 'pending', null, null),
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', '2a948950-6582-4bef-a234-1c6afc9043b9', 'pending', null, null),
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', '29b67fb8-4658-4f40-8d8b-7a2a620a85ea', 'pending', null, null),
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', 'c6c263a3-3723-4c6c-800e-7a43d1b6d4de', 'pending', null, null),
  ('3f6c595f-8e96-45b3-8853-1fad89a72ab2', '5ec9a62d-4ea2-4eef-9266-c005520ae633', 'pending', null, null);