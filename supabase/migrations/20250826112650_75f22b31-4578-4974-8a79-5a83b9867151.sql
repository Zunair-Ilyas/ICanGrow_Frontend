-- Insert sample client data for testing and demonstration
INSERT INTO public.clients (
  id,
  name,
  email,
  phone,
  company,
  address,
  license_number,
  client_type,
  status,
  notes,
  created_by,
  created_at,
  updated_at
) VALUES 
  -- Active Retailers
  (
    gen_random_uuid(),
    'Sarah Johnson',
    'sarah@greenleafdispensary.com',
    '+1-555-0123',
    'Green Leaf Dispensary',
    '123 Main St, Denver, CO 80202',
    'COD-RET-2024-001',
    'retailer',
    'active',
    'Premium retailer with strong sales volume. Prefers indica strains.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-01-15 10:30:00+00',
    '2024-01-15 10:30:00+00'
  ),
  (
    gen_random_uuid(),
    'Michael Chen',
    'mike@budandbeyond.com',
    '+1-555-0456',
    'Bud & Beyond',
    '456 Cannabis Ave, Los Angeles, CA 90210',
    'CAL-RET-2024-087',
    'retailer',
    'active',
    'High-volume client. Weekly orders. Excellent payment history.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-02-20 14:15:00+00',
    '2024-02-20 14:15:00+00'
  ),
  (
    gen_random_uuid(),
    'Emma Rodriguez',
    'emma@plantseedco.com',
    '+1-555-0789',
    'Plant & Seed Co.',
    '789 Hemp St, Austin, TX 78701',
    'TEX-RET-2024-045',
    'retailer',
    'active',
    'Focuses on CBD products and wellness. Monthly bulk orders.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-03-10 09:45:00+00',
    '2024-03-10 09:45:00+00'
  ),
  
  -- Active Distributors
  (
    gen_random_uuid(),
    'David Kim',
    'david@westcoastdist.com',
    '+1-555-1234',
    'West Coast Distribution',
    '321 Distribution Blvd, Portland, OR 97201',
    'ORE-DST-2024-012',
    'distributor',
    'active',
    'Large distributor serving Pacific Northwest. Handles logistics for 50+ retailers.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-01-05 16:20:00+00',
    '2024-01-05 16:20:00+00'
  ),
  (
    gen_random_uuid(),
    'Lisa Thompson',
    'lisa@mountaindist.com',
    '+1-555-5678',
    'Mountain State Distributors',
    '654 Rocky Rd, Boulder, CO 80301',
    'COD-DST-2024-008',
    'distributor',
    'active',
    'Regional distributor for Colorado mountain communities. Reliable partner.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-02-01 11:30:00+00',
    '2024-02-01 11:30:00+00'
  ),
  
  -- Medical/Pharmacy (as retailer)
  (
    gen_random_uuid(),
    'Dr. James Wilson',
    'jwilson@healinggardens.com',
    '+1-555-9876',
    'Healing Gardens Medical',
    '987 Wellness Way, San Francisco, CA 94102',
    'CAL-MED-2024-156',
    'retailer',
    'active',
    'Medical cannabis specialty pharmacy. Focus on patient care and education.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-03-15 13:00:00+00',
    '2024-03-15 13:00:00+00'
  ),
  
  -- Prospects (as active for now)
  (
    gen_random_uuid(),
    'Rachel Martinez',
    'rachel@newleafdispensary.com',
    '+1-555-2468',
    'New Leaf Dispensary',
    '147 Green St, Phoenix, AZ 85001',
    'ARI-RET-2024-089',
    'retailer',
    'active',
    'New dispensary opening next month. Initial consultation completed. Pending first order.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-07-20 15:45:00+00',
    '2024-07-20 15:45:00+00'
  ),
  (
    gen_random_uuid(),
    'Tony Benedetto',
    'tony@cannabisconnection.com',
    '+1-555-1357',
    'Cannabis Connection',
    '258 Commerce Dr, Las Vegas, NV 89101',
    'NEV-RET-2024-034',
    'retailer',
    'active',
    'Interested in premium flower products. Evaluating suppliers. Large potential volume.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-08-01 10:15:00+00',
    '2024-08-01 10:15:00+00'
  ),
  
  -- Inactive/Archived
  (
    gen_random_uuid(),
    'Kevin Sullivan',
    'kevin@oldschoolcannabis.com',
    '+1-555-8642',
    'Old School Cannabis',
    '369 Vintage Ave, Sacramento, CA 95814',
    'CAL-RET-2023-178',
    'retailer',
    'archived',
    'Former client. Closed business due to market changes. Contract ended March 2024.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2023-11-10 12:00:00+00',
    '2024-03-15 12:00:00+00'
  ),
  
  -- Recent additions
  (
    gen_random_uuid(),
    'Amanda Foster',
    'amanda@earthlyessentials.com',
    '+1-555-7531',
    'Earthly Essentials',
    '741 Organic Blvd, Seattle, WA 98101',
    'WAS-RET-2024-067',
    'retailer',
    'active',
    'Eco-friendly dispensary chain. Interested in sustainable growing practices. High-quality focus.',
    (SELECT user_id FROM profiles WHERE role = 'admin' LIMIT 1),
    '2024-07-01 08:30:00+00',
    '2024-07-01 08:30:00+00'
  );