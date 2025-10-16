-- Fix the ambiguous reference in generate_qms_reference_number function
CREATE OR REPLACE FUNCTION public.generate_qms_reference_number(record_type qms_record_type)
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
  CASE record_type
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

-- Fix the set_qms_reference_number trigger function
CREATE OR REPLACE FUNCTION public.set_qms_reference_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    NEW.reference_number := public.generate_qms_reference_number(NEW.record_type);
  END IF;
  RETURN NEW;
END;
$$;