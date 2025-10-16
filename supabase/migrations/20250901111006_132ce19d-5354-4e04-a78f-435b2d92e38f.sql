-- Add comprehensive dummy data for suppliers and purchase orders

-- Insert additional suppliers with diverse profiles
INSERT INTO public.suppliers (
  name, email, phone, address, contact_person, license_number, supplier_type, status,
  approval_status, materials_supplied, payment_terms, notes, performance_score,
  quality_rating, delivery_rating, compliance_rating, last_audit_date, next_audit_date,
  certification_expiry, created_by, approved_by, approval_date
) VALUES
  ('HydroTech Solutions Ltd', 'orders@hydrotech.com', '+1-555-0201', '1245 Industrial Blvd, Denver, CO 80204', 'Sarah Mitchell', 'HTS-2024-001', 'equipment', 'active', 'approved', ARRAY['hydroponic_systems', 'grow_lights', 'ventilation'], 'Net 30', 'Premium hydroponic equipment supplier', 92, 95, 88, 90, '2024-01-15', '2024-07-15', '2025-12-31', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-20'),
  ('Green Earth Nutrients Inc', 'sales@greenearth.com', '+1-555-0202', '876 Agriculture Way, Portland, OR 97201', 'Mike Rodriguez', 'GEN-2023-087', 'nutrients', 'active', 'approved', ARRAY['organic_nutrients', 'fertilizers', 'soil_amendments'], 'Net 15', 'Organic nutrient specialist', 88, 90, 92, 85, '2023-11-20', '2024-05-20', '2025-06-30', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2023-12-01'),
  ('Pacific Packaging Co', 'info@pacificpack.com', '+1-555-0203', '2341 Commerce St, Los Angeles, CA 90015', 'Lisa Chen', 'PPC-2024-012', 'packaging', 'active', 'approved', ARRAY['containers', 'labels', 'bags', 'security_seals'], 'Net 30', 'Child-resistant packaging specialist', 95, 98, 94, 96, '2024-02-10', '2024-08-10', '2026-01-15', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-15'),
  ('Advanced Climate Systems', 'support@advclimate.com', '+1-555-0204', '567 Technology Dr, Austin, TX 78701', 'David Park', 'ACS-2023-156', 'equipment', 'active', 'approved', ARRAY['hvac_systems', 'environmental_controls', 'monitoring_equipment'], 'Net 45', 'Climate control specialists', 90, 87, 93, 89, '2023-12-05', '2024-06-05', '2025-09-30', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2023-12-20'),
  ('BioSecure Labs Equipment', 'procurement@biosecure.com', '+1-555-0205', '789 Research Blvd, Cambridge, MA 02139', 'Jennifer Walsh', 'BSL-2024-003', 'equipment', 'active', 'approved', ARRAY['lab_equipment', 'testing_instruments', 'safety_equipment'], 'Net 60', 'Laboratory equipment and testing solutions', 87, 91, 84, 92, '2024-01-30', '2024-07-30', '2025-11-15', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-05'),
  ('Rapid Delivery Logistics', 'dispatch@rapidlogistics.com', '+1-555-0206', '432 Freight Ave, Chicago, IL 60601', 'Carlos Martinez', 'RDL-2023-089', 'logistics', 'active', 'pending', ARRAY['transportation', 'warehousing', 'tracking_services'], 'Net 15', 'Fast delivery and logistics services', 75, 70, 85, 72, '2023-10-15', '2024-04-15', '2024-12-31', '00000000-0000-4000-8000-000000000001', NULL, NULL),
  ('Organic Soil Solutions', 'orders@orgsoil.com', '+1-555-0207', '123 Farm Road, Sacramento, CA 95814', 'Amanda Thompson', 'OSS-2024-021', 'nutrients', 'active', 'approved', ARRAY['organic_soil', 'compost', 'soil_amendments'], 'Net 30', 'Premium organic growing media', 91, 93, 89, 94, '2024-02-20', '2024-08-20', '2025-10-31', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-25'),
  ('Security Systems Pro', 'sales@securitypro.com', '+1-555-0208', '888 Safety Blvd, Phoenix, AZ 85001', 'Robert Kim', 'SSP-2023-134', 'security', 'active', 'approved', ARRAY['security_cameras', 'access_control', 'alarm_systems'], 'Net 30', 'Comprehensive security solutions', 89, 86, 91, 88, '2023-09-10', '2024-03-10', '2025-05-20', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2023-09-25');

-- Insert comprehensive purchase orders with realistic scenarios
INSERT INTO public.purchase_orders (
  po_number, supplier_id, status, priority, total_amount, subtotal, vat_amount, vat_percentage,
  expected_delivery_date, delivery_address, delivery_instructions, payment_terms, notes,
  created_by, approved_by, approval_date, created_at, updated_at
) VALUES
  ('PO-000002', (SELECT id FROM suppliers WHERE name = 'HydroTech Solutions Ltd'), 'approved', 'high', 15525.00, 13500.00, 2025.00, 15.0, '2024-02-15', '123 Main Facility, Cannabis Corp', 'Deliver to loading dock, require signature', 'Net 30', 'Urgent: New grow room setup', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-01', '2024-01-28 09:15:00', '2024-02-01 14:30:00'),
  ('PO-000003', (SELECT id FROM suppliers WHERE name = 'Green Earth Nutrients Inc'), 'delivered', 'medium', 3450.00, 3000.00, 450.00, 15.0, '2024-01-20', '123 Main Facility, Cannabis Corp', 'Store in cool, dry area', 'Net 15', 'Monthly nutrient supply', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-10', '2024-01-08 11:20:00', '2024-01-22 16:45:00'),
  ('PO-000004', (SELECT id FROM suppliers WHERE name = 'Pacific Packaging Co'), 'pending', 'low', 2875.00, 2500.00, 375.00, 15.0, '2024-02-25', '123 Main Facility, Cannabis Corp', 'Coordinate with packaging team', 'Net 30', 'Q1 packaging materials order', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-05 10:30:00', '2024-02-05 10:30:00'),
  ('PO-000005', (SELECT id FROM suppliers WHERE name = 'Advanced Climate Systems'), 'approved', 'high', 22080.00, 19200.00, 2880.00, 15.0, '2024-03-01', '123 Main Facility, Cannabis Corp', 'Installation team required, coordinate with facilities', 'Net 45', 'HVAC system upgrade for Rooms B & C', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-08', '2024-02-03 14:15:00', '2024-02-08 09:20:00'),
  ('PO-000006', (SELECT id FROM suppliers WHERE name = 'BioSecure Labs Equipment'), 'delivered', 'medium', 8625.00, 7500.00, 1125.00, 15.0, '2024-01-30', '123 Main Facility, Cannabis Corp', 'Fragile equipment - handle with care', 'Net 60', 'Lab equipment for quality testing', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-15', '2024-01-12 13:45:00', '2024-02-02 11:30:00'),
  ('PO-000007', (SELECT id FROM suppliers WHERE name = 'Organic Soil Solutions'), 'pending', 'medium', 4140.00, 3600.00, 540.00, 15.0, '2024-02-20', '123 Main Facility, Cannabis Corp', 'Deliver to greenhouse area', 'Net 30', 'Soil amendment for spring planting', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-07 08:45:00', '2024-02-07 08:45:00'),
  ('PO-000008', (SELECT id FROM suppliers WHERE name = 'Security Systems Pro'), 'approved', 'high', 12650.00, 11000.00, 1650.00, 15.0, '2024-02-28', '123 Main Facility, Cannabis Corp', 'Security clearance required for installation', 'Net 30', 'Additional security cameras for compliance', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-06', '2024-02-04 16:20:00', '2024-02-06 10:15:00'),
  ('PO-000009', (SELECT id FROM suppliers WHERE name = 'HydroTech Solutions Ltd'), 'cancelled', 'low', 5750.00, 5000.00, 750.00, 15.0, '2024-02-10', '123 Main Facility, Cannabis Corp', 'Order cancelled - duplicate purchase', 'Net 30', 'Cancelled - found better pricing elsewhere', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-01-25 12:30:00', '2024-02-08 14:45:00'),
  ('PO-000010', (SELECT id FROM suppliers WHERE name = 'Green Earth Nutrients Inc'), 'pending', 'high', 6900.00, 6000.00, 900.00, 15.0, '2024-02-12', '123 Main Facility, Cannabis Corp', 'Rush order - needed for active batches', 'Net 15', 'Emergency nutrient resupply', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-09 07:30:00', '2024-02-09 07:30:00'),
  ('PO-000011', (SELECT id FROM suppliers WHERE name = 'Pacific Packaging Co'), 'delivered', 'medium', 1725.00, 1500.00, 225.00, 15.0, '2024-01-25', '123 Main Facility, Cannabis Corp', 'Rush delivery completed', 'Net 30', 'Emergency packaging for batch completion', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-18', '2024-01-16 15:20:00', '2024-01-28 09:45:00'),
  ('PO-000012', (SELECT id FROM suppliers WHERE name = 'Advanced Climate Systems'), 'pending', 'low', 3450.00, 3000.00, 450.00, 15.0, '2024-03-15', '123 Main Facility, Cannabis Corp', 'Maintenance parts - no rush', 'Net 45', 'Quarterly maintenance supplies', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-10 11:15:00', '2024-02-10 11:15:00'),
  ('PO-000013', (SELECT id FROM suppliers WHERE name = 'BioSecure Labs Equipment'), 'approved', 'medium', 4600.00, 4000.00, 600.00, 15.0, '2024-02-22', '123 Main Facility, Cannabis Corp', 'Calibration required upon delivery', 'Net 60', 'Replacement testing equipment', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-09', '2024-02-08 13:25:00', '2024-02-09 16:40:00'),
  ('PO-000014', (SELECT id FROM suppliers WHERE name = 'Organic Soil Solutions'), 'delivered', 'medium', 2760.00, 2400.00, 360.00, 15.0, '2024-01-18', '123 Main Facility, Cannabis Corp', 'Delivered as scheduled', 'Net 30', 'Organic soil for clone propagation', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-01-12', '2024-01-10 09:50:00', '2024-01-20 14:15:00'),
  ('PO-000015', (SELECT id FROM suppliers WHERE name = 'Security Systems Pro'), 'pending', 'medium', 2300.00, 2000.00, 300.00, 15.0, '2024-02-18', '123 Main Facility, Cannabis Corp', 'Installation during non-business hours', 'Net 30', 'Security system maintenance contract', '00000000-0000-4000-8000-000000000001', NULL, NULL, '2024-02-09 10:20:00', '2024-02-09 10:20:00'),
  ('PO-000016', (SELECT id FROM suppliers WHERE name = 'HydroTech Solutions Ltd'), 'approved', 'high', 18400.00, 16000.00, 2400.00, 15.0, '2024-02-29', '123 Main Facility, Cannabis Corp', 'New facility expansion equipment', 'Net 30', 'Equipment for new grow room D', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2024-02-10', '2024-02-07 08:15:00', '2024-02-10 12:30:00');

-- Create purchase_order_items table if it doesn't exist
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

-- Enable RLS on purchase_order_items
ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for purchase_order_items
CREATE POLICY "Procurement roles can manage purchase order items" ON public.purchase_order_items
  FOR ALL USING (get_user_role() = ANY (ARRAY['admin'::text, 'cultivation_lead'::text, 'qa_manager'::text, 'packaging_dispatch'::text]));

CREATE POLICY "Users can view purchase order items" ON public.purchase_order_items
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Insert comprehensive purchase order items
INSERT INTO public.purchase_order_items (
  po_id, product_name, description, quantity, unit_price, total_price, unit_of_measure, supplier_sku, notes
) VALUES
  -- PO-000002 (HydroTech Solutions) - $13,500
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000002'), 'LED Grow Light 600W Full Spectrum', 'High-efficiency LED grow light with full spectrum output', 6, 450.00, 2700.00, 'each', 'HTS-LED-600W', 'Samsung LM301H diodes'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000002'), 'Hydroponic NFT System 4x8', 'Nutrient Film Technique system for 32 plants', 2, 1200.00, 2400.00, 'each', 'HTS-NFT-4x8', 'Includes reservoir and pumps'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000002'), 'Environmental Controller Pro', 'Advanced climate control system with sensors', 1, 2800.00, 2800.00, 'each', 'HTS-ENV-PRO', 'WiFi enabled with mobile app'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000002'), 'Carbon Filter 8" x 24"', 'High-capacity activated carbon filter', 4, 185.00, 740.00, 'each', 'HTS-CF-8x24', '99.9% odor elimination'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000002'), 'Inline Fan 8" 750CFM', 'High-performance ventilation fan', 4, 215.00, 860.00, 'each', 'HTS-FAN-8-750', 'Variable speed controller'),

  -- PO-000003 (Green Earth Nutrients) - $3,000
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000003'), 'Organic Base Nutrient A+B', 'Two-part organic nutrient system', 20, 65.00, 1300.00, 'gallon', 'GEN-BASE-AB', 'OMRI listed organic'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000003'), 'Cal-Mag Supplement', 'Calcium and magnesium supplement', 12, 45.00, 540.00, 'gallon', 'GEN-CALMAG', 'Prevents deficiencies'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000003'), 'Bloom Booster Organic', 'Phosphorus and potassium booster for flowering', 8, 85.00, 680.00, 'gallon', 'GEN-BLOOM', 'Enhances flower development'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000003'), 'Root Enhancer Mycorrhizae', 'Beneficial bacteria and fungi for roots', 15, 32.00, 480.00, 'pound', 'GEN-MYCOR', 'Increases nutrient uptake'),

  -- PO-000004 (Pacific Packaging) - $2,500
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000004'), 'Child-Resistant Glass Jars 1oz', 'Premium glass jars with CR caps', 500, 2.80, 1400.00, 'each', 'PPC-JAR-1OZ', 'UV protective amber glass'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000004'), 'Holographic Security Labels', 'Tamper-evident security labels', 1000, 0.45, 450.00, 'each', 'PPC-HOLO-SEC', 'Void if removed technology'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000004'), 'Mylar Barrier Bags 1/8oz', 'Smell-proof mylar bags with heat seal', 2000, 0.18, 360.00, 'each', 'PPC-MYLAR-1/8', 'Food grade materials'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000004'), 'Product Labels COA QR Code', 'Custom labels with QR code for COA access', 2500, 0.12, 300.00, 'each', 'PPC-LABEL-QR', 'Waterproof adhesive'),

  -- PO-000005 (Advanced Climate Systems) - $19,200
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000005'), 'HVAC Unit 5-Ton Commercial', 'Commercial grade HVAC system', 2, 6500.00, 13000.00, 'each', 'ACS-HVAC-5T', 'Energy star rated'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000005'), 'Dehumidification System 150PPD', 'Commercial dehumidifier 150 pint/day', 1, 2800.00, 2800.00, 'each', 'ACS-DEHUM-150', 'Built-in condensate pump'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000005'), 'CO2 Generator Natural Gas', 'CO2 enrichment system for plant growth', 1, 1200.00, 1200.00, 'each', 'ACS-CO2-NG', 'Safety shutoff included'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000005'), 'Environmental Monitoring Sensors', 'Wireless temp/humidity/CO2 sensors', 8, 275.00, 2200.00, 'each', 'ACS-SENSOR-THC', 'Real-time monitoring'),

  -- PO-000006 (BioSecure Labs Equipment) - $7,500
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000006'), 'Digital Microscope 1000x', 'High-resolution digital microscope', 1, 2800.00, 2800.00, 'each', 'BSL-MICRO-1000X', 'USB camera included'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000006'), 'pH/EC Meter Combo Professional', 'Laboratory grade pH and conductivity meter', 2, 450.00, 900.00, 'each', 'BSL-PHEC-PRO', 'Automatic calibration'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000006'), 'Analytical Balance 0.1mg', 'High precision analytical balance', 1, 1800.00, 1800.00, 'each', 'BSL-BAL-01MG', 'Internal calibration'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000006'), 'Moisture Content Analyzer', 'Halogen moisture analyzer for testing', 1, 2000.00, 2000.00, 'each', 'BSL-MOIST-HAL', 'Automatic shutdown'),

  -- PO-000007 (Organic Soil Solutions) - $3,600
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000007'), 'Premium Organic Potting Mix', 'Professionally blended organic growing medium', 50, 28.00, 1400.00, 'cubic_foot', 'OSS-MIX-PREM', 'Mycorrhizae inoculated'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000007'), 'Worm Casting Compost', 'Pure earthworm castings for soil amendment', 40, 35.00, 1400.00, 'cubic_foot', 'OSS-WORM-CAST', 'Pathogen-free organic'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000007'), 'Perlite Horticultural Grade', 'Expanded perlite for drainage improvement', 30, 18.00, 540.00, 'cubic_foot', 'OSS-PERLITE', 'Dust-free processed'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000007'), 'Coconut Coir Bricks', 'Compressed coconut fiber growing medium', 25, 10.40, 260.00, 'each', 'OSS-COIR-BRICK', 'Low salt, pH buffered'),

  -- PO-000008 (Security Systems Pro) - $11,000
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000008'), 'IP Security Camera 4K', 'High-definition IP security camera with night vision', 8, 285.00, 2280.00, 'each', 'SSP-CAM-4K-NV', 'Weatherproof rated'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000008'), 'Network Video Recorder 16CH', '16-channel NVR with 8TB storage', 1, 1200.00, 1200.00, 'each', 'SSP-NVR-16CH', 'Remote monitoring capable'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000008'), 'Access Control Keypad', 'Biometric fingerprint access control', 4, 350.00, 1400.00, 'each', 'SSP-ACCESS-BIO', 'Up to 1000 users'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000008'), 'Motion Detection Sensors', 'PIR motion sensors for perimeter security', 12, 95.00, 1140.00, 'each', 'SSP-PIR-MOTION', 'Pet immune technology'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000008'), 'Security System Installation', 'Professional installation and setup', 1, 4980.00, 4980.00, 'service', 'SSP-INSTALL', 'Includes training and warranty'),

  -- Additional items for other POs with smaller quantities
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000010'), 'Emergency Nutrient Kit', 'Complete nutrient solution for immediate use', 12, 125.00, 1500.00, 'kit', 'GEN-EMERG-KIT', 'Ready-to-use formula'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000010'), 'pH Down Organic', 'Organic pH adjustment solution', 24, 85.00, 2040.00, 'gallon', 'GEN-PH-DOWN', 'Phosphoric acid based'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000010'), 'Foliar Feed Spray', 'Organic foliar nutrient spray', 18, 95.00, 1710.00, 'gallon', 'GEN-FOLIAR', 'Immediately available nutrients'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000010'), 'Beneficial Microbes', 'Live beneficial bacteria supplement', 20, 82.50, 1650.00, 'gallon', 'GEN-MICROBES', 'Increases plant immunity'),

  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000011'), 'Exit Bags Child-Resistant', 'State-compliant exit packaging bags', 1000, 0.85, 850.00, 'each', 'PPC-EXIT-BAG', 'Meets all regulations'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000011'), 'Batch Tracking Labels', 'Seed-to-sale tracking labels', 500, 0.75, 375.00, 'each', 'PPC-TRACK-LBL', 'Barcode and QR code'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000011'), 'Weighing Boats Plastic', 'Disposable weighing boats for portioning', 2000, 0.15, 300.00, 'each', 'PPC-WEIGH-BOAT', 'Anti-static treated'),

  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000013'), 'Calibration Weight Set', 'NIST traceable calibration weights', 1, 850.00, 850.00, 'set', 'BSL-CAL-WEIGHT', 'Class F1 accuracy'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000013'), 'Test Tube Rack Stainless', 'Stainless steel test tube rack', 4, 125.00, 500.00, 'each', 'BSL-RACK-SS', 'Autoclave compatible'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000013'), 'Laboratory Pipettes Set', 'Variable volume micropipettes', 1, 1200.00, 1200.00, 'set', 'BSL-PIPETTE-SET', '3-piece set with tips'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000013'), 'Sample Storage Vials', 'Glass vials with screw caps for samples', 200, 5.50, 1100.00, 'each', 'BSL-VIAL-GLASS', 'Amber glass UV protection'),
  ((SELECT id FROM purchase_orders WHERE po_number = 'PO-000013'), 'Desiccant Packets', 'Silica gel packets for moisture control', 100, 9.50, 950.00, 'each', 'BSL-DESSICANT', 'Food grade silica gel');

-- Add trigger for auto-updating purchase order totals
CREATE OR REPLACE FUNCTION update_po_totals()
RETURNS TRIGGER AS $$
BEGIN
  -- Update purchase order totals when items are modified
  UPDATE purchase_orders 
  SET 
    subtotal = (SELECT COALESCE(SUM(total_price), 0) FROM purchase_order_items WHERE po_id = COALESCE(NEW.po_id, OLD.po_id)),
    vat_amount = (SELECT COALESCE(SUM(total_price), 0) FROM purchase_order_items WHERE po_id = COALESCE(NEW.po_id, OLD.po_id)) * 0.15,
    total_amount = (SELECT COALESCE(SUM(total_price), 0) FROM purchase_order_items WHERE po_id = COALESCE(NEW.po_id, OLD.po_id)) * 1.15,
    updated_at = now()
  WHERE id = COALESCE(NEW.po_id, OLD.po_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for purchase order items
CREATE TRIGGER update_po_totals_trigger
  AFTER INSERT OR UPDATE OR DELETE ON purchase_order_items
  FOR EACH ROW EXECUTE FUNCTION update_po_totals();