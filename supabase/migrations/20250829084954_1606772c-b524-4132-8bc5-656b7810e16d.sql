-- Add missing foreign key constraints for eBR signatures and batch releases

-- Add foreign key constraint for ebr_signatures.signer_id to profiles.user_id
ALTER TABLE public.ebr_signatures 
ADD CONSTRAINT ebr_signatures_signer_id_fkey 
FOREIGN KEY (signer_id) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Add foreign key constraint for batch_releases.released_by to profiles.user_id  
ALTER TABLE public.batch_releases 
ADD CONSTRAINT batch_releases_released_by_fkey 
FOREIGN KEY (released_by) REFERENCES public.profiles(user_id) ON DELETE SET NULL;