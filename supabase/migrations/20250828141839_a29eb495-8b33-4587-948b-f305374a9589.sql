-- Create QMS Schedules table for calendar functionality
CREATE TABLE IF NOT EXISTS public.qms_schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  schedule_type TEXT NOT NULL DEFAULT 'inspection', -- inspection, audit, review, training
  frequency TEXT DEFAULT 'monthly', -- daily, weekly, monthly, quarterly, yearly, one-time
  start_date DATE NOT NULL,
  due_date DATE,
  assigned_to UUID REFERENCES public.profiles(user_id),
  linked_qms_record_id UUID,
  status TEXT NOT NULL DEFAULT 'scheduled', -- scheduled, in_progress, completed, overdue, cancelled
  priority TEXT DEFAULT 'medium', -- low, medium, high, critical
  location TEXT,
  estimated_duration_hours NUMERIC,
  recurring_rule TEXT, -- cron-like expression for complex recurring schedules
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create QMS Team Assignments table
CREATE TABLE IF NOT EXISTS public.qms_team_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(user_id),
  qms_area TEXT NOT NULL, -- quality_control, auditing, compliance, documentation, training
  responsibility_level TEXT NOT NULL DEFAULT 'team_member', -- lead, supervisor, team_member, reviewer
  permissions JSONB DEFAULT '[]'::jsonb, -- array of permission strings
  assigned_by UUID NOT NULL,
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  specializations TEXT[], -- areas of expertise
  workload_capacity INTEGER DEFAULT 100, -- percentage capacity
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create CAPA Records table for Corrective and Preventive Actions
CREATE TABLE IF NOT EXISTS public.capa_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  capa_number TEXT NOT NULL UNIQUE,
  linked_deviation_id UUID REFERENCES public.deviations(id),
  linked_audit_id UUID,
  capa_type TEXT NOT NULL DEFAULT 'corrective', -- corrective, preventive, both
  title TEXT NOT NULL,
  description TEXT,
  root_cause_analysis TEXT,
  immediate_action TEXT,
  corrective_action TEXT,
  preventive_action TEXT,
  effectiveness_check TEXT,
  verification_method TEXT,
  assigned_to UUID REFERENCES public.profiles(user_id),
  target_completion_date DATE,
  actual_completion_date DATE,
  status TEXT NOT NULL DEFAULT 'open', -- open, in_progress, verification, closed, cancelled
  priority TEXT DEFAULT 'medium',
  cost_estimate NUMERIC,
  actual_cost NUMERIC,
  approval_required BOOLEAN DEFAULT true,
  approved_by UUID,
  approval_date DATE,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.qms_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qms_team_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.capa_records ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for QMS Schedules
CREATE POLICY "QA managers can manage QMS schedules" ON public.qms_schedules
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

CREATE POLICY "Users can view QMS schedules" ON public.qms_schedules
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create RLS policies for QMS Team Assignments  
CREATE POLICY "QA managers can manage team assignments" ON public.qms_team_assignments
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

CREATE POLICY "Users can view team assignments" ON public.qms_team_assignments
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create RLS policies for CAPA Records
CREATE POLICY "Users can view CAPA records" ON public.capa_records
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA managers can manage CAPA records" ON public.capa_records
  FOR ALL USING (get_user_role() = ANY(ARRAY['admin', 'qa_manager', 'cultivation_lead']));

CREATE POLICY "Assignees can update CAPA records" ON public.capa_records
  FOR UPDATE USING (auth.uid() = assigned_to OR auth.uid() = created_by);

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_qms_schedules_updated_at
  BEFORE UPDATE ON public.qms_schedules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_qms_team_assignments_updated_at
  BEFORE UPDATE ON public.qms_team_assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_capa_records_updated_at
  BEFORE UPDATE ON public.capa_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate CAPA numbers
CREATE OR REPLACE FUNCTION public.generate_capa_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  next_num INTEGER;
  capa_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(capa_records.capa_number FROM 'CAPA-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.capa_records
  WHERE capa_records.capa_number ~ '^CAPA-\d+$';
  
  capa_number := 'CAPA-' || LPAD(next_num::TEXT, 4, '0');
  RETURN capa_number;
END;
$$;

-- Add trigger to auto-generate CAPA numbers
CREATE OR REPLACE FUNCTION public.set_capa_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.capa_number IS NULL OR NEW.capa_number = '' THEN
    NEW.capa_number := public.generate_capa_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_capa_number_trigger
  BEFORE INSERT ON public.capa_records
  FOR EACH ROW
  EXECUTE FUNCTION public.set_capa_number();