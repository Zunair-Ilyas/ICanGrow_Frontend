-- Create QMS record types enum
CREATE TYPE qms_record_type AS ENUM (
  'checklist',
  'inspection', 
  'deviation',
  'corrective_action',
  'preventive_action',
  'audit_finding'
);

-- Create QMS record status enum  
CREATE TYPE qms_record_status AS ENUM (
  'open',
  'in_progress', 
  'pending_review',
  'approved',
  'rejected',
  'completed',
  'closed'
);

-- Create QMS severity levels enum
CREATE TYPE qms_severity_level AS ENUM (
  'low',
  'medium', 
  'high',
  'critical'
);

-- Create main QMS records table
CREATE TABLE public.qms_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  record_type qms_record_type NOT NULL,
  batch_id UUID REFERENCES public.batches(id),
  stage_id UUID REFERENCES public.stages(id), 
  cycle_id UUID REFERENCES public.growth_cycles(id),
  title TEXT NOT NULL,
  description TEXT,
  data JSONB DEFAULT '{}',
  status qms_record_status NOT NULL DEFAULT 'open',
  severity qms_severity_level DEFAULT 'medium',
  due_date DATE,
  completed_date DATE,
  created_by UUID NOT NULL,
  assigned_to UUID,
  reviewed_by UUID,
  approved_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  parent_record_id UUID REFERENCES public.qms_records(id), -- For linking corrective actions to deviations
  reference_number TEXT UNIQUE,
  attachments TEXT[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}'
);

-- Enable RLS
ALTER TABLE public.qms_records ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for QMS records
CREATE POLICY "Users can view QMS records" 
ON public.qms_records 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA and supervisors can create QMS records" 
ON public.qms_records 
FOR INSERT 
WITH CHECK (
  auth.uid() = created_by AND 
  get_user_role() = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead', 'grower'])
);

CREATE POLICY "Creators and QA managers can update QMS records" 
ON public.qms_records 
FOR UPDATE 
USING (
  auth.uid() = created_by OR 
  auth.uid() = assigned_to OR 
  get_user_role() = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead'])
);

-- Create QMS attachments table
CREATE TABLE public.qms_attachments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  qms_record_id UUID NOT NULL REFERENCES public.qms_records(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  description TEXT,
  uploaded_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for attachments
ALTER TABLE public.qms_attachments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for QMS attachments
CREATE POLICY "Users can view QMS attachments" 
ON public.qms_attachments 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create QMS attachments" 
ON public.qms_attachments 
FOR INSERT 
WITH CHECK (auth.uid() = uploaded_by);

-- Create function to generate QMS reference numbers
CREATE OR REPLACE FUNCTION public.generate_qms_reference_number(record_type_param qms_record_type)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  prefix TEXT;
  next_num INTEGER;
  reference_number TEXT;
BEGIN
  -- Set prefix based on record type
  prefix := CASE record_type_param
    WHEN 'checklist' THEN 'CHK'
    WHEN 'inspection' THEN 'INS' 
    WHEN 'deviation' THEN 'DEV'
    WHEN 'corrective_action' THEN 'CA'
    WHEN 'preventive_action' THEN 'PA'
    WHEN 'audit_finding' THEN 'AUD'
    ELSE 'QMS'
  END;
  
  -- Get next sequential number
  SELECT COALESCE(MAX(CAST(SUBSTRING(reference_number FROM prefix || '-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.qms_records
  WHERE reference_number ~ ('^' || prefix || '-\d+$');
  
  reference_number := prefix || '-' || LPAD(next_num::TEXT, 4, '0');
  RETURN reference_number;
END;
$$;

-- Create trigger to auto-generate reference numbers
CREATE OR REPLACE FUNCTION public.set_qms_reference_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    NEW.reference_number := public.generate_qms_reference_number(NEW.record_type);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_qms_reference_number_trigger
  BEFORE INSERT ON public.qms_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_qms_reference_number();

-- Create trigger for updated_at
CREATE TRIGGER update_qms_records_updated_at
  BEFORE UPDATE ON public.qms_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_qms_records_batch_id ON public.qms_records(batch_id);
CREATE INDEX idx_qms_records_stage_id ON public.qms_records(stage_id);
CREATE INDEX idx_qms_records_record_type ON public.qms_records(record_type);
CREATE INDEX idx_qms_records_status ON public.qms_records(status);
CREATE INDEX idx_qms_records_created_by ON public.qms_records(created_by);
CREATE INDEX idx_qms_records_assigned_to ON public.qms_records(assigned_to);
CREATE INDEX idx_qms_records_created_at ON public.qms_records(created_at);
CREATE INDEX idx_qms_attachments_qms_record_id ON public.qms_attachments(qms_record_id);