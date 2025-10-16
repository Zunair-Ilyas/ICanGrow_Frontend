-- Create complaints table
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  product_batch_id UUID,
  product_name TEXT,
  complaint_type TEXT NOT NULL DEFAULT 'quality',
  severity TEXT NOT NULL DEFAULT 'low',
  description TEXT NOT NULL,
  date_received DATE NOT NULL DEFAULT CURRENT_DATE,
  date_resolved DATE,
  status TEXT NOT NULL DEFAULT 'open',
  assigned_to UUID,
  investigation_notes TEXT,
  corrective_action TEXT,
  root_cause TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view complaints"
  ON public.complaints FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create complaints"
  ON public.complaints FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "QA managers can update complaints"
  ON public.complaints FOR UPDATE
  USING (auth.uid() = created_by OR get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

-- Create function to generate complaint numbers
CREATE OR REPLACE FUNCTION public.generate_complaint_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  next_num INTEGER;
  complaint_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(complaints.complaint_number FROM 'CMP-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.complaints
  WHERE complaints.complaint_number ~ '^CMP-\d+$';
  
  complaint_number := 'CMP-' || LPAD(next_num::TEXT, 4, '0');
  RETURN complaint_number;
END;
$$;

-- Create trigger to auto-generate complaint numbers
CREATE OR REPLACE FUNCTION public.set_complaint_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.complaint_number IS NULL OR NEW.complaint_number = '' THEN
    NEW.complaint_number := public.generate_complaint_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_complaint_number_trigger
  BEFORE INSERT ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.set_complaint_number();

-- Create updated_at trigger
CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert dummy data
INSERT INTO public.complaints (
  complaint_number,
  customer_name,
  customer_email,
  customer_phone,
  product_batch_id,
  product_name,
  complaint_type,
  severity,
  description,
  date_received,
  status,
  assigned_to,
  investigation_notes,
  created_by
) VALUES
('CMP-0001', 'John Smith', 'john.smith@email.com', '+1-555-0123', '550e8400-e29b-41d4-a716-446655440001', 'Purple Kush', 'quality', 'medium', 'Product had unusual smell and taste, not consistent with previous purchases.', '2025-08-30', 'investigating', '00000000-0000-4000-8000-000000000001', 'Initial investigation started. Product sample sent to lab for testing.', '00000000-0000-4000-8000-000000000001'),
('CMP-0002', 'Sarah Johnson', 'sarah.j@email.com', '+1-555-0456', '550e8400-e29b-41d4-a716-446655440002', 'Blue Dream', 'packaging', 'low', 'Packaging was damaged upon delivery, some product spilled out.', '2025-08-28', 'resolved', '00000000-0000-4000-8000-000000000001', 'Packaging issue identified. Updated packaging procedures implemented.', '00000000-0000-4000-8000-000000000001'),
('CMP-0003', 'Mike Chen', 'mike.chen@email.com', '+1-555-0789', '550e8400-e29b-41d4-a716-446655440003', 'White Widow', 'potency', 'high', 'Product potency significantly lower than advertised on COA. Customer reports no effects.', '2025-08-25', 'open', '00000000-0000-4000-8000-000000000001', 'Urgent investigation required. Batch may need recall.', '00000000-0000-4000-8000-000000000001'),
('CMP-0004', 'Lisa Brown', 'lisa.brown@email.com', '+1-555-0321', '550e8400-e29b-41d4-a716-446655440001', 'Purple Kush', 'contamination', 'high', 'Customer found foreign material (possible mold) in product. Reported illness after consumption.', '2025-08-20', 'investigating', '00000000-0000-4000-8000-000000000001', 'Critical investigation in progress. Product batch quarantined pending lab results.', '00000000-0000-4000-8000-000000000001'),
('CMP-0005', 'Robert Wilson', 'r.wilson@email.com', '+1-555-0654', '550e8400-e29b-41d4-a716-446655440002', 'Blue Dream', 'labeling', 'medium', 'Product label information does not match COA. THC percentage discrepancy noted.', '2025-08-15', 'resolved', '00000000-0000-4000-8000-000000000001', 'Labeling error confirmed. Corrected labels applied to remaining inventory.', '00000000-0000-4000-8000-000000000001');

-- Create recall records table
CREATE TABLE IF NOT EXISTS public.recall_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recall_number TEXT NOT NULL,
  batch_ids UUID[] NOT NULL,
  product_names TEXT[] NOT NULL,
  recall_type TEXT NOT NULL DEFAULT 'voluntary',
  severity TEXT NOT NULL DEFAULT 'medium',
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  date_initiated DATE NOT NULL DEFAULT CURRENT_DATE,
  date_completed DATE,
  status TEXT NOT NULL DEFAULT 'active',
  affected_customers INTEGER DEFAULT 0,
  units_recalled INTEGER DEFAULT 0,
  units_recovered INTEGER DEFAULT 0,
  regulatory_notification_sent BOOLEAN DEFAULT false,
  public_notification_required BOOLEAN DEFAULT false,
  root_cause_analysis TEXT,
  corrective_actions TEXT,
  initiated_by UUID NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for recall records
ALTER TABLE public.recall_records ENABLE ROW LEVEL SECURITY;

-- Create policies for recall records
CREATE POLICY "Users can view recall records"
  ON public.recall_records FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA managers can create recall records"
  ON public.recall_records FOR INSERT
  WITH CHECK (auth.uid() = created_by AND get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

CREATE POLICY "QA managers can update recall records"
  ON public.recall_records FOR UPDATE
  USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

-- Create function to generate recall numbers
CREATE OR REPLACE FUNCTION public.generate_recall_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  next_num INTEGER;
  recall_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(recall_records.recall_number FROM 'REC-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.recall_records
  WHERE recall_records.recall_number ~ '^REC-\d+$';
  
  recall_number := 'REC-' || LPAD(next_num::TEXT, 4, '0');
  RETURN recall_number;
END;
$$;

-- Create trigger to auto-generate recall numbers
CREATE OR REPLACE FUNCTION public.set_recall_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.recall_number IS NULL OR NEW.recall_number = '' THEN
    NEW.recall_number := public.generate_recall_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_recall_number_trigger
  BEFORE INSERT ON public.recall_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_recall_number();

-- Create updated_at trigger for recalls
CREATE TRIGGER update_recall_records_updated_at
  BEFORE UPDATE ON public.recall_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert dummy recall data
INSERT INTO public.recall_records (
  recall_number,
  batch_ids,
  product_names,
  recall_type,
  severity,
  reason,
  description,
  date_initiated,
  status,
  affected_customers,
  units_recalled,
  units_recovered,
  regulatory_notification_sent,
  public_notification_required,
  root_cause_analysis,
  corrective_actions,
  initiated_by,
  created_by
) VALUES
('REC-0001', ARRAY['550e8400-e29b-41d4-a716-446655440003']::UUID[], ARRAY['White Widow'], 'voluntary', 'high', 'contamination', 'Potential mold contamination detected in batch. Precautionary recall initiated.', '2025-08-26', 'active', 25, 100, 78, true, true, 'Environmental controls failed during flowering stage leading to increased moisture.', 'Upgraded HVAC system, enhanced monitoring protocols, staff retraining completed.', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001'),
('REC-0002', ARRAY['550e8400-e29b-41d4-a716-446655440002']::UUID[], ARRAY['Blue Dream'], 'regulatory', 'medium', 'labeling', 'Incorrect THC percentage on product labels. Regulatory compliance issue.', '2025-08-10', 'completed', 15, 50, 47, true, false, 'Human error in label printing process. Insufficient quality control checks.', 'Implemented double-check system for all labels, updated training procedures.', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001');