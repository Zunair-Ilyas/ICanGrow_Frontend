-- Clean up orphaned eBR records that reference non-existent batches
DELETE FROM public.qms_ebr 
WHERE batch_id NOT IN (SELECT id FROM public.batches);

-- Clean up orphaned signatures and releases if any
DELETE FROM public.ebr_signatures 
WHERE ebr_id NOT IN (SELECT id FROM public.qms_ebr);

DELETE FROM public.batch_releases 
WHERE ebr_id NOT IN (SELECT id FROM public.qms_ebr);

-- Now add the missing foreign key constraints for eBR system
-- Add foreign key constraint for ebr_signatures.signer_id to profiles.user_id
ALTER TABLE public.ebr_signatures 
ADD CONSTRAINT fk_ebr_signatures_signer_id 
FOREIGN KEY (signer_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Add foreign key constraint for batch_releases.released_by to profiles.user_id  
ALTER TABLE public.batch_releases
ADD CONSTRAINT fk_batch_releases_released_by
FOREIGN KEY (released_by) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Add foreign key constraint for qms_ebr.batch_id to batches.id
ALTER TABLE public.qms_ebr
ADD CONSTRAINT fk_qms_ebr_batch_id
FOREIGN KEY (batch_id) REFERENCES public.batches(id) ON DELETE CASCADE;

-- Add foreign key constraint for qms_ebr.approved_by to profiles.user_id
ALTER TABLE public.qms_ebr
ADD CONSTRAINT fk_qms_ebr_approved_by
FOREIGN KEY (approved_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Add foreign key constraint for qms_ebr.created_by to profiles.user_id  
ALTER TABLE public.qms_ebr
ADD CONSTRAINT fk_qms_ebr_created_by
FOREIGN KEY (created_by) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

-- Update RLS policies for ebr_signatures to work with new relationships
DROP POLICY IF EXISTS "QA can create signatures" ON public.ebr_signatures;
CREATE POLICY "QA can create signatures" ON public.ebr_signatures
FOR INSERT WITH CHECK (
  (auth.uid() = signer_id) AND 
  (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text]))
);

DROP POLICY IF EXISTS "Users can view signatures for accessible eBRs" ON public.ebr_signatures;  
CREATE POLICY "Users can view signatures for accessible eBRs" ON public.ebr_signatures
FOR SELECT USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.qms_ebr 
    WHERE qms_ebr.id = ebr_signatures.ebr_id
  )
);

-- Add RLS policies for batch_releases
ALTER TABLE public.batch_releases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "QA can create batch releases" ON public.batch_releases
FOR INSERT WITH CHECK (
  (auth.uid() = released_by) AND
  (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text]))
);

CREATE POLICY "Users can view batch releases" ON public.batch_releases  
FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "QA can update batch releases" ON public.batch_releases
FOR UPDATE USING (
  (auth.uid() = released_by) OR
  (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text]))
);