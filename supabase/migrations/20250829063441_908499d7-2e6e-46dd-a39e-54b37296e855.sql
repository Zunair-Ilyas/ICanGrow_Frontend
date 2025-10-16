-- Phase 1: Database Schema Enhancements for eBR System

-- Create eBR signatures table for 21 CFR Part 11 compliance
CREATE TABLE public.ebr_signatures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ebr_id UUID NOT NULL REFERENCES public.qms_ebr(id) ON DELETE CASCADE,
  signer_id UUID NOT NULL,
  signature_type TEXT NOT NULL CHECK (signature_type IN ('review', 'approval', 'rejection')),
  signature_reason TEXT,
  signature_method TEXT NOT NULL DEFAULT 'password' CHECK (signature_method IN ('password', 'biometric', 'pin')),
  ip_address INET,
  user_agent TEXT,
  signed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create eBR review checklist table for structured QA workflows
CREATE TABLE public.ebr_review_checklist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ebr_id UUID NOT NULL REFERENCES public.qms_ebr(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL,
  checklist_item TEXT NOT NULL,
  item_category TEXT NOT NULL CHECK (item_category IN ('documentation', 'deviations', 'environmental', 'quality', 'packaging', 'testing')),
  is_compliant BOOLEAN,
  comments TEXT,
  evidence_urls TEXT[],
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create batch release tracking table
CREATE TABLE public.batch_releases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID NOT NULL,
  ebr_id UUID NOT NULL REFERENCES public.qms_ebr(id),
  released_by UUID NOT NULL,
  release_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  release_conditions TEXT,
  quarantine_lifted_at TIMESTAMP WITH TIME ZONE,
  release_certificate_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add quarantine status to finished_goods_inventory
ALTER TABLE public.finished_goods_inventory 
ADD COLUMN IF NOT EXISTS quarantine_status TEXT DEFAULT 'quarantined' CHECK (quarantine_status IN ('quarantined', 'released', 'rejected'));

-- Add electronic signature fields to qms_ebr
ALTER TABLE public.qms_ebr 
ADD COLUMN IF NOT EXISTS reviewed_by UUID,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS approved_by UUID,
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS requires_reprocessing BOOLEAN DEFAULT false;

-- Create equipment calibration logs table
CREATE TABLE public.equipment_calibrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  equipment_id TEXT NOT NULL,
  equipment_name TEXT NOT NULL,
  calibration_date DATE NOT NULL,
  next_calibration_date DATE,
  calibrated_by UUID NOT NULL,
  certificate_number TEXT,
  calibration_result TEXT NOT NULL DEFAULT 'pass' CHECK (calibration_result IN ('pass', 'fail', 'conditional')),
  linked_batch_ids UUID[],
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.ebr_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebr_review_checklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_calibrations ENABLE ROW LEVEL SECURITY;

-- RLS policies for ebr_signatures
CREATE POLICY "Users can view signatures for accessible eBRs" 
ON public.ebr_signatures 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA can create signatures" 
ON public.ebr_signatures 
FOR INSERT 
WITH CHECK (auth.uid() = signer_id AND get_user_role() = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead']));

-- RLS policies for ebr_review_checklist
CREATE POLICY "Reviewers can manage their checklists" 
ON public.ebr_review_checklist 
FOR ALL 
USING (auth.uid() = reviewer_id OR get_user_role() = ANY (ARRAY['admin', 'qa_manager']));

-- RLS policies for batch_releases
CREATE POLICY "Users can view batch releases" 
ON public.batch_releases 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA can manage batch releases" 
ON public.batch_releases 
FOR ALL 
USING (get_user_role() = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead']));

-- RLS policies for equipment_calibrations
CREATE POLICY "Users can view equipment calibrations" 
ON public.equipment_calibrations 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authorized users can manage calibrations" 
ON public.equipment_calibrations 
FOR ALL 
USING (get_user_role() = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead', 'environmental_tech']))
WITH CHECK (auth.uid() = calibrated_by);

-- Create updated triggers
CREATE TRIGGER update_ebr_review_checklist_updated_at
BEFORE UPDATE ON public.ebr_review_checklist
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_equipment_calibrations_updated_at
BEFORE UPDATE ON public.equipment_calibrations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enhanced function to handle batch release workflow
CREATE OR REPLACE FUNCTION public.approve_ebr_with_signature(
  p_ebr_id UUID,
  p_signer_id UUID,
  p_signature_reason TEXT DEFAULT NULL,
  p_signature_method TEXT DEFAULT 'password'
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  ebr_record RECORD;
  batch_record RECORD;
  release_id UUID;
  result JSONB;
BEGIN
  -- Get eBR details
  SELECT * INTO ebr_record FROM public.qms_ebr WHERE id = p_ebr_id;
  
  IF ebr_record.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'eBR not found');
  END IF;
  
  -- Check if user has permission
  IF NOT (get_user_role(p_signer_id) = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead'])) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient permissions');
  END IF;
  
  -- Update eBR status to approved
  UPDATE public.qms_ebr 
  SET 
    compliance_status = 'approved',
    approved_by = p_signer_id,
    approved_at = now(),
    updated_at = now()
  WHERE id = p_ebr_id;
  
  -- Create electronic signature record
  INSERT INTO public.ebr_signatures (
    ebr_id, signer_id, signature_type, signature_reason, signature_method, ip_address
  ) VALUES (
    p_ebr_id, p_signer_id, 'approval', p_signature_reason, p_signature_method, 
    inet_client_addr()
  );
  
  -- Create batch release record
  INSERT INTO public.batch_releases (
    batch_id, ebr_id, released_by, quarantine_lifted_at
  ) VALUES (
    ebr_record.batch_id, p_ebr_id, p_signer_id, now()
  ) RETURNING id INTO release_id;
  
  -- Update finished goods inventory to released status
  UPDATE public.finished_goods_inventory 
  SET quarantine_status = 'released'
  WHERE batch_id = ebr_record.batch_id;
  
  result := jsonb_build_object(
    'success', true,
    'ebr_id', p_ebr_id,
    'release_id', release_id,
    'approved_by', p_signer_id,
    'approved_at', now()
  );
  
  RETURN result;
END;
$$;

-- Enhanced function to reject eBR with signature
CREATE OR REPLACE FUNCTION public.reject_ebr_with_signature(
  p_ebr_id UUID,
  p_signer_id UUID,
  p_rejection_reason TEXT,
  p_requires_reprocessing BOOLEAN DEFAULT false
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  ebr_record RECORD;
  result JSONB;
BEGIN
  -- Get eBR details
  SELECT * INTO ebr_record FROM public.qms_ebr WHERE id = p_ebr_id;
  
  IF ebr_record.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'eBR not found');
  END IF;
  
  -- Check permissions
  IF NOT (get_user_role(p_signer_id) = ANY (ARRAY['admin', 'qa_manager', 'cultivation_lead'])) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Insufficient permissions');
  END IF;
  
  -- Update eBR status to rejected
  UPDATE public.qms_ebr 
  SET 
    compliance_status = 'rejected',
    reviewed_by = p_signer_id,
    reviewed_at = now(),
    rejection_reason = p_rejection_reason,
    requires_reprocessing = p_requires_reprocessing,
    updated_at = now()
  WHERE id = p_ebr_id;
  
  -- Create signature record
  INSERT INTO public.ebr_signatures (
    ebr_id, signer_id, signature_type, signature_reason, signature_method, ip_address
  ) VALUES (
    p_ebr_id, p_signer_id, 'rejection', p_rejection_reason, 'password', 
    inet_client_addr()
  );
  
  -- Update finished goods to rejected status
  UPDATE public.finished_goods_inventory 
  SET quarantine_status = 'rejected'
  WHERE batch_id = ebr_record.batch_id;
  
  result := jsonb_build_object(
    'success', true,
    'ebr_id', p_ebr_id,
    'rejected_by', p_signer_id,
    'rejected_at', now(),
    'requires_reprocessing', p_requires_reprocessing
  );
  
  RETURN result;
END;
$$;