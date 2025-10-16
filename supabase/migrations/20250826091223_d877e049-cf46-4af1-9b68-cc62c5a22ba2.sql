-- Drop and recreate the function to fix parameter name conflict
DROP FUNCTION IF EXISTS public.generate_qms_reference_number(qms_record_type);

CREATE OR REPLACE FUNCTION public.generate_qms_reference_number(record_type_param qms_record_type)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  prefix text;
  next_num integer;
  ref_number text;
BEGIN
  -- Set prefix based on record type
  CASE record_type_param
    WHEN 'deviation' THEN prefix := 'DEV';
    WHEN 'inspection' THEN prefix := 'INS';
    WHEN 'checklist' THEN prefix := 'CHK';
    WHEN 'corrective_action' THEN prefix := 'CAPA';
    ELSE prefix := 'QMS';
  END CASE;
  
  -- Get next number for this record type
  SELECT COALESCE(MAX(CAST(SUBSTRING(qr.reference_number FROM prefix || '-(\\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.qms_records qr
  WHERE qr.reference_number ~ ('^' || prefix || '-\\d+$');
  
  -- Generate reference number
  ref_number := prefix || '-' || LPAD(next_num::TEXT, 4, '0');
  
  RETURN ref_number;
END;
$$;