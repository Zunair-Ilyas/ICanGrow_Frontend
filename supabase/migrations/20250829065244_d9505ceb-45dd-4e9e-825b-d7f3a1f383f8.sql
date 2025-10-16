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

-- Enable RLS on batch_releases if not already enabled
ALTER TABLE public.batch_releases ENABLE ROW LEVEL SECURITY;