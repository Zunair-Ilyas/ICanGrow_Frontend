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