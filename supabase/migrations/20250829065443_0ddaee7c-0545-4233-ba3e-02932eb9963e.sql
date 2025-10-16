-- Create function for rejecting eBR with signature
CREATE OR REPLACE FUNCTION public.reject_ebr_with_signature(
  p_ebr_id uuid, 
  p_signer_id uuid, 
  p_rejection_reason text DEFAULT NULL::text,
  p_requires_reprocessing boolean DEFAULT false
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  ebr_record RECORD;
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
  
  -- Update eBR status to rejected
  UPDATE public.qms_ebr 
  SET 
    compliance_status = 'rejected',
    rejection_reason = p_rejection_reason,
    requires_reprocessing = p_requires_reprocessing,
    updated_at = now()
  WHERE id = p_ebr_id;
  
  -- Create electronic signature record
  INSERT INTO public.ebr_signatures (
    ebr_id, signer_id, signature_type, signature_reason, signature_method, ip_address
  ) VALUES (
    p_ebr_id, p_signer_id, 'rejection', p_rejection_reason, 'password', 
    inet_client_addr()
  );
  
  -- Keep finished goods in quarantine status for rejected eBRs
  UPDATE public.finished_goods_inventory 
  SET quarantine_status = 'quarantined'
  WHERE batch_id = ebr_record.batch_id;
  
  result := jsonb_build_object(
    'success', true,
    'ebr_id', p_ebr_id,
    'rejected_by', p_signer_id,
    'rejection_reason', p_rejection_reason,
    'requires_reprocessing', p_requires_reprocessing
  );
  
  RETURN result;
END;
$function$;

-- Create finished goods inventory table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.finished_goods_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid REFERENCES public.batches(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  strain text NOT NULL,
  package_date date DEFAULT CURRENT_DATE,
  quantity_available numeric DEFAULT 0,
  unit_type text DEFAULT 'grams',
  qa_status text DEFAULT 'pending' CHECK (qa_status IN ('pending', 'approved', 'rejected')),
  quarantine_status text DEFAULT 'quarantined' CHECK (quarantine_status IN ('quarantined', 'released')),
  lot_number text,
  expiry_date date,
  storage_location text,
  created_by uuid REFERENCES public.profiles(user_id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on finished_goods_inventory
ALTER TABLE public.finished_goods_inventory ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for finished_goods_inventory
CREATE POLICY "QA can manage finished goods inventory" 
ON public.finished_goods_inventory FOR ALL 
USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text, 'packaging_dispatch'::text]));

CREATE POLICY "Users can view finished goods inventory" 
ON public.finished_goods_inventory FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Add trigger for updated_at
CREATE TRIGGER update_finished_goods_inventory_updated_at
BEFORE UPDATE ON public.finished_goods_inventory
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();