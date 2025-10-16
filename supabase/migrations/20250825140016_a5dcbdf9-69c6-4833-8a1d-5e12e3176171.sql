-- First, clear strain references in batches to avoid foreign key constraint violations
UPDATE public.batches SET strain_id = NULL WHERE strain_id IS NOT NULL;

-- Now delete all existing strains to eliminate naming conflicts
DELETE FROM public.strains;