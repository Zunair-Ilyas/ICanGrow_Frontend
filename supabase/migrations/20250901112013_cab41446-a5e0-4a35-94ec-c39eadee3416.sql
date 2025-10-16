-- Add comprehensive dummy data for suppliers and purchase orders

-- Insert additional suppliers
INSERT INTO public.suppliers (
  name, email, phone, address, contact_person, license_number, supplier_type, status,
  approval_status, materials_supplied, payment_terms, notes, performance_score,
  quality_rating, delivery_rating, compliance_rating, last_audit_date, next_audit_date,
  certification_expiry, created_by, approved_by, approval_date
) VALUES
  ('HydroTech Solutions Ltd', 'orders@hydrotech.com', '+1-555-0201', '1245 Industrial Blvd, Denver, CO 80204', 'Sarah Mitchell', 'HTS-2024-001', 'equipment', 'active', 'approved', ARRAY['hydroponic_systems', 'grow_lights', 'ventilation'], 'Net 30', 'Premium hydroponic equipment supplier', 92, 5, 4, 5, '2024-01-15'::date, '2024-07-15'::date, '2025-12-31'::date, '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-20'::date),
  ('Green Earth Nutrients Inc', 'sales@greenearth.com', '+1-555-0202', '876 Agriculture Way, Portland, OR 97201', 'Mike Rodriguez', 'GEN-2023-087', 'materials', 'active', 'approved', ARRAY['organic_nutrients', 'fertilizers', 'soil_amendments'], 'Net 15', 'Organic nutrient specialist', 88, 4, 5, 4, '2023-11-20'::date, '2024-05-20'::date, '2025-06-30'::date, '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2023-12-01'::date),
  ('Pacific Packaging Co', 'info@pacificpack.com', '+1-555-0203', '2341 Commerce St, Los Angeles, CA 90015', 'Lisa Chen', 'PPC-2024-012', 'packaging', 'active', 'approved', ARRAY['containers', 'labels', 'bags', 'security_seals'], 'Net 30', 'Child-resistant packaging specialist', 95, 5, 5, 5, '2024-02-10'::date, '2024-08-10'::date, '2026-01-15'::date, '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-15'::date),
  ('Advanced Climate Systems', 'support@advclimate.com', '+1-555-0204', '567 Technology Dr, Austin, TX 78701', 'David Park', 'ACS-2023-156', 'equipment', 'active', 'approved', ARRAY['hvac_systems', 'environmental_controls', 'monitoring_equipment'], 'Net 45', 'Climate control specialists', 90, 4, 5, 4, '2023-12-05'::date, '2024-06-05'::date, '2025-09-30'::date, '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2023-12-20'::date),
  ('BioSecure Labs Equipment', 'procurement@biosecure.com', '+1-555-0205', '789 Research Blvd, Cambridge, MA 02139', 'Jennifer Walsh', 'BSL-2024-003', 'testing', 'active', 'approved', ARRAY['lab_equipment', 'testing_instruments', 'safety_equipment'], 'Net 60', 'Laboratory equipment and testing solutions', 87, 5, 4, 5, '2024-01-30'::date, '2024-07-30'::date, '2025-11-15'::date, '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-05'::date);

-- Insert purchase orders with realistic data
INSERT INTO public.purchase_orders (
  po_number, store_id, supplier_id, status, priority, total_amount, subtotal, vat_amount, vat_percentage,
  expected_delivery_date, delivery_address, delivery_instructions, payment_terms, notes,
  created_by, approved_by, approval_date, created_at, updated_at
) VALUES
  ('PO-200001', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'HydroTech Solutions Ltd'), 'processing', 'high', 15525.00, 13500.00, 2025.00, 15.0, '2024-02-15'::date, '123 Main Facility, Cannabis Corp', 'Deliver to loading dock', 'Net 30', 'New grow room setup', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-01'::date, '2024-01-28 09:15:00'::timestamp, '2024-02-01 14:30:00'::timestamp),
  ('PO-200002', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'Green Earth Nutrients Inc'), 'fulfilled', 'medium', 3450.00, 3000.00, 450.00, 15.0, '2024-01-20'::date, '123 Main Facility, Cannabis Corp', 'Store in cool area', 'Net 15', 'Monthly nutrient supply', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-10'::date, '2024-01-08 11:20:00'::timestamp, '2024-01-22 16:45:00'::timestamp),
  ('PO-200003', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'Pacific Packaging Co'), 'pending', 'low', 2875.00, 2500.00, 375.00, 15.0, '2024-02-25'::date, '123 Main Facility, Cannabis Corp', 'Coordinate with packaging team', 'Net 30', 'Q1 packaging materials', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-05 10:30:00'::timestamp, '2024-02-05 10:30:00'::timestamp),
  ('PO-200004', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'Advanced Climate Systems'), 'processing', 'high', 22080.00, 19200.00, 2880.00, 15.0, '2024-03-01'::date, '123 Main Facility, Cannabis Corp', 'Installation team required', 'Net 45', 'HVAC system upgrade', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-08'::date, '2024-02-03 14:15:00'::timestamp, '2024-02-08 09:20:00'::timestamp),
  ('PO-200005', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'BioSecure Labs Equipment'), 'fulfilled', 'medium', 8625.00, 7500.00, 1125.00, 15.0, '2024-01-30'::date, '123 Main Facility, Cannabis Corp', 'Handle with care', 'Net 60', 'Lab equipment for quality testing', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-15'::date, '2024-01-12 13:45:00'::timestamp, '2024-02-02 11:30:00'::timestamp),
  ('PO-200006', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'Pacific Packaging Co'), 'pending', 'medium', 1850.00, 1600.00, 240.00, 15.0, '2024-02-20', '123 Main Facility, Cannabis Corp', 'Rush order if possible', 'Net 30', 'Additional packaging supplies', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-08 14:20:00'::timestamp, '2024-02-08 14:20:00'::timestamp),
  ('PO-200007', '00000000-0000-4000-8000-000000000001', (SELECT id FROM suppliers WHERE name = 'Green Earth Nutrients Inc'), 'processing', 'high', 4200.00, 3652.00, 548.00, 15.0, '2024-02-14', '123 Main Facility, Cannabis Corp', 'Emergency order', 'Net 15', 'Nutrient deficiency emergency', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-09'::date, '2024-02-09 08:30:00'::timestamp, '2024-02-09 11:15:00'::timestamp);

-- Create purchase_order_items table if it doesn't exist with proper structure
CREATE TABLE IF NOT EXISTS public.purchase_order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  po_id UUID NOT NULL,
  product_name TEXT NOT NULL,
  description TEXT,
  quantity NUMERIC NOT NULL,
  unit_price NUMERIC NOT NULL,
  total_price NUMERIC NOT NULL,
  unit_of_measure TEXT NOT NULL DEFAULT 'each',
  supplier_sku TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on purchase_order_items if not already enabled
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'purchase_order_items' 
    AND schemaname = 'public'
  ) THEN
    ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;
    
    CREATE POLICY "Procurement roles can manage purchase order items" ON public.purchase_order_items
      FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'cultivation_lead'::text, 'qa_manager'::text, 'packaging_dispatch'::text]));

    CREATE POLICY "Users can view purchase order items" ON public.purchase_order_items
      FOR SELECT USING (auth.uid() IS NOT NULL);
  END IF;
END $$;