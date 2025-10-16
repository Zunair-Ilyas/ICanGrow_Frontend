-- Create inventory management tables

-- Inventory lots table for tracking individual lots/batches
CREATE TABLE IF NOT EXISTS public.inventory_lots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_code TEXT NOT NULL UNIQUE,
  batch_id UUID REFERENCES public.batches(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL CHECK (product_type IN ('flower', 'trim', 'oil', 'packaged')),
  product_name TEXT NOT NULL,
  strain TEXT NOT NULL,
  stage TEXT NOT NULL CHECK (stage IN ('harvest', 'cure', 'packaging')),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'quarantine', 'expired', 'approved')),
  facility TEXT NOT NULL,
  quantity NUMERIC NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit_of_measure TEXT NOT NULL DEFAULT 'grams' CHECK (unit_of_measure IN ('grams', 'kilograms', 'ounces', 'pounds', 'units')),
  expiry_date DATE,
  coa_approved BOOLEAN DEFAULT FALSE,
  coa_record_id UUID REFERENCES public.coa_records(id),
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Stock levels per facility for real-time tracking
CREATE TABLE IF NOT EXISTS public.stock_levels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_id UUID NOT NULL REFERENCES public.inventory_lots(id) ON DELETE CASCADE,
  facility TEXT NOT NULL,
  available_quantity NUMERIC NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
  reserved_quantity NUMERIC NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lot_id, facility)
);

-- Stock movements for complete traceability
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_id UUID NOT NULL REFERENCES public.inventory_lots(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('receive', 'consume', 'package', 'dispatch', 'adjust', 'quarantine', 'release')),
  quantity NUMERIC NOT NULL,
  unit_of_measure TEXT NOT NULL,
  from_facility TEXT,
  to_facility TEXT,
  reference_id UUID, -- Can reference dispatch_id, batch_id, etc.
  reference_type TEXT, -- 'dispatch', 'batch', 'adjustment', etc.
  reason TEXT,
  performed_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enhanced dispatch table (replacing dispatch_records)
DROP TABLE IF EXISTS public.dispatch_records CASCADE;

CREATE TABLE IF NOT EXISTS public.dispatches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dispatch_number TEXT NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  origin_facility TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'confirmed', 'delivered')),
  carrier TEXT,
  driver_name TEXT,
  vehicle_info TEXT,
  license_plate TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT
);

-- Dispatch items linking to specific inventory lots
CREATE TABLE IF NOT EXISTS public.dispatch_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dispatch_id UUID NOT NULL REFERENCES public.dispatches(id) ON DELETE CASCADE,
  lot_id UUID NOT NULL REFERENCES public.inventory_lots(id) ON DELETE RESTRICT,
  quantity NUMERIC NOT NULL CHECK (quantity > 0),
  unit_of_measure TEXT NOT NULL,
  available_at_selection NUMERIC, -- For audit trail
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.inventory_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for inventory_lots
CREATE POLICY "Users can view inventory lots" ON public.inventory_lots
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Managers can manage inventory lots" ON public.inventory_lots
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager', 'packaging_dispatch']));

-- RLS Policies for stock_levels
CREATE POLICY "Users can view stock levels" ON public.stock_levels
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Managers can manage stock levels" ON public.stock_levels
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager', 'packaging_dispatch']));

-- RLS Policies for stock_movements
CREATE POLICY "Users can view stock movements" ON public.stock_movements
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Managers can create stock movements" ON public.stock_movements
  FOR INSERT WITH CHECK (
    auth.uid() = performed_by AND 
    get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager', 'packaging_dispatch'])
  );

-- RLS Policies for dispatches
CREATE POLICY "Users can view dispatches" ON public.dispatches
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Dispatch roles can manage dispatches" ON public.dispatches
  FOR ALL USING (
    get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager', 'packaging_dispatch'])
  )
  WITH CHECK (auth.uid() = created_by);

-- RLS Policies for dispatch_items
CREATE POLICY "Users can view dispatch items" ON public.dispatch_items
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Dispatch roles can manage dispatch items" ON public.dispatch_items
  FOR ALL USING (
    get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager', 'packaging_dispatch'])
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_inventory_lots_batch_id ON public.inventory_lots(batch_id);
CREATE INDEX IF NOT EXISTS idx_inventory_lots_stage_status ON public.inventory_lots(stage, status);
CREATE INDEX IF NOT EXISTS idx_inventory_lots_facility ON public.inventory_lots(facility);
CREATE INDEX IF NOT EXISTS idx_stock_levels_lot_facility ON public.stock_levels(lot_id, facility);
CREATE INDEX IF NOT EXISTS idx_stock_movements_lot_id ON public.stock_movements(lot_id);
CREATE INDEX IF NOT EXISTS idx_dispatches_status ON public.dispatches(status);
CREATE INDEX IF NOT EXISTS idx_dispatch_items_dispatch_id ON public.dispatch_items(dispatch_id);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_inventory()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_inventory_lots_updated_at
  BEFORE UPDATE ON public.inventory_lots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_inventory();

CREATE TRIGGER update_stock_levels_updated_at
  BEFORE UPDATE ON public.stock_levels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_inventory();

CREATE TRIGGER update_dispatches_updated_at
  BEFORE UPDATE ON public.dispatches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_inventory();

-- Function to generate dispatch numbers
CREATE OR REPLACE FUNCTION generate_dispatch_number()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  dispatch_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(d.dispatch_number FROM 'DSP-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.dispatches d
  WHERE d.dispatch_number ~ '^DSP-\d+$';
  
  dispatch_number := 'DSP-' || LPAD(next_num::TEXT, 6, '0');
  RETURN dispatch_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate dispatch numbers
CREATE OR REPLACE FUNCTION set_dispatch_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.dispatch_number IS NULL OR NEW.dispatch_number = '' THEN
    NEW.dispatch_number := generate_dispatch_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_dispatch_number_trigger
  BEFORE INSERT ON public.dispatches
  FOR EACH ROW EXECUTE FUNCTION set_dispatch_number();