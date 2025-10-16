-- Insert sample clients with all required fields
INSERT INTO clients (id, name, company, email, license_number, status, created_by, created_at) VALUES
('11111111-1111-1111-1111-111111111111', 'John Smith', 'Green Valley Cannabis Co', 'john@greenvalley.com', 'LIC-2024-001', 'active', '00000000-0000-4000-8000-000000000001', now()),
('22222222-2222-2222-2222-222222222222', 'Sarah Johnson', 'Mile High Dispensary', 'sarah@milehigh.com', 'LIC-2024-002', 'active', '00000000-0000-4000-8000-000000000001', now()),
('33333333-3333-3333-3333-333333333333', 'Mike Davis', 'Rocky Mountain Cannabis', 'mike@rockymountain.com', 'LIC-2024-003', 'active', '00000000-0000-4000-8000-000000000001', now());