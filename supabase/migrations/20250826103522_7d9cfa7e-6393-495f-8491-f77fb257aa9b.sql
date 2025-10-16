-- Create audit numbering function
CREATE OR REPLACE FUNCTION public.generate_audit_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  next_num INTEGER;
  audit_number TEXT;
  current_year TEXT;
BEGIN
  current_year := EXTRACT(year FROM now())::text;
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(audits.audit_number FROM 'AUD-' || current_year || '-(\d+)') AS INTEGER)), 0) + 1
  INTO next_num
  FROM public.audits
  WHERE audits.audit_number ~ ('^AUD-' || current_year || '-\d+$');
  
  audit_number := 'AUD-' || current_year || '-' || LPAD(next_num::TEXT, 3, '0');
  RETURN audit_number;
END;
$function$;

-- Create trigger to auto-generate audit numbers
CREATE OR REPLACE FUNCTION public.set_audit_number()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.audit_number IS NULL OR NEW.audit_number = '' THEN
    NEW.audit_number := public.generate_audit_number();
  END IF;
  RETURN NEW;
END;
$function$;

-- Add trigger to audits table
DROP TRIGGER IF EXISTS set_audit_number_trigger ON public.audits;
CREATE TRIGGER set_audit_number_trigger
  BEFORE INSERT ON public.audits
  FOR EACH ROW
  EXECUTE FUNCTION public.set_audit_number();