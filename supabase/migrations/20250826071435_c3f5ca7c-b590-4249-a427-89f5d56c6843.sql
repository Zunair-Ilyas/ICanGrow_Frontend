-- Clean up duplicate curing stages
-- Remove the duplicate curing stage (stage_order 6) and update batch_stages to use the correct one
UPDATE batch_stages 
SET stage_id = 'ae05005a-6a76-4465-b565-e8192c3dc9c5' 
WHERE stage_id = '6627d344-2543-4561-9c5c-dc03dc7bec75';

-- Delete the duplicate curing stage
DELETE FROM stages WHERE id = '6627d344-2543-4561-9c5c-dc03dc7bec75';

-- Update packaging stage order from 7 to 6
UPDATE stages 
SET stage_order = 6 
WHERE id = '5ec9a62d-4ea2-4eef-9266-c005520ae633';

-- Clean up any invalid batch stage entries that might reference non-existent stages
DELETE FROM batch_stages 
WHERE batch_id = '5b0dea9d-d4e9-4d57-b992-760335c36465' 
AND stage_id = '6627d344-2543-4561-9c5c-dc03dc7bec75';

-- Add trigger to ensure only one active stage per batch
CREATE OR REPLACE FUNCTION ensure_single_active_stage()
RETURNS TRIGGER AS $$
BEGIN
    -- If this stage is being set to active, set all other stages in the same batch to completed or pending
    IF NEW.status = 'active' THEN
        UPDATE batch_stages 
        SET status = CASE 
            WHEN completed_at IS NOT NULL THEN 'completed'
            ELSE 'pending'
        END
        WHERE batch_id = NEW.batch_id AND id != NEW.id AND status = 'active';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for batch_stages
DROP TRIGGER IF EXISTS trigger_ensure_single_active_stage ON batch_stages;
CREATE TRIGGER trigger_ensure_single_active_stage
    BEFORE UPDATE ON batch_stages
    FOR EACH ROW
    EXECUTE FUNCTION ensure_single_active_stage();