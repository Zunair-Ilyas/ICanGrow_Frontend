-- Fix duplicate stage orders and clean up stage progression
-- First, fix the curing stage to have stage_order 6, and packaging to have stage_order 7
UPDATE public.stages SET stage_order = 6 WHERE name = 'curing';
UPDATE public.stages SET stage_order = 7 WHERE name = 'packaging';

-- Add sequential validation function
CREATE OR REPLACE FUNCTION public.validate_stage_sequence()
RETURNS TRIGGER AS $$
DECLARE
  prev_stage_completed BOOLEAN;
  current_order INTEGER;
  prev_order INTEGER;
BEGIN
  -- Get the stage order for the stage being started
  SELECT stage_order INTO current_order 
  FROM public.stages 
  WHERE id = NEW.stage_id;
  
  -- If this is the first stage (cloning), allow it
  IF current_order = 1 THEN
    RETURN NEW;
  END IF;
  
  -- Check if previous stage is completed
  prev_order := current_order - 1;
  
  SELECT EXISTS(
    SELECT 1 FROM public.batch_stages bs
    JOIN public.stages s ON s.id = bs.stage_id
    WHERE bs.batch_id = NEW.batch_id 
      AND s.stage_order = prev_order
      AND bs.status = 'completed'
  ) INTO prev_stage_completed;
  
  -- If starting a stage and previous stage isn't completed, prevent it
  IF NEW.status = 'active' AND NOT prev_stage_completed THEN
    RAISE EXCEPTION 'Cannot start stage %. Previous stage (order %) must be completed first.', current_order, prev_order;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for stage sequence validation
DROP TRIGGER IF EXISTS validate_stage_sequence_trigger ON public.batch_stages;
CREATE TRIGGER validate_stage_sequence_trigger
  BEFORE UPDATE OF status ON public.batch_stages
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_stage_sequence();

-- Function to create next stage automatically when one is completed
CREATE OR REPLACE FUNCTION public.auto_create_next_stage()
RETURNS TRIGGER AS $$
DECLARE
  next_stage_id UUID;
  current_order INTEGER;
  next_order INTEGER;
BEGIN
  -- Only trigger when a stage is completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Get current stage order
    SELECT stage_order INTO current_order
    FROM public.stages
    WHERE id = NEW.stage_id;
    
    next_order := current_order + 1;
    
    -- Get next stage ID
    SELECT id INTO next_stage_id
    FROM public.stages
    WHERE stage_order = next_order
    AND is_active = true;
    
    -- Create next stage if it exists and doesn't already exist for this batch
    IF next_stage_id IS NOT NULL THEN
      INSERT INTO public.batch_stages (batch_id, stage_id, status)
      SELECT NEW.batch_id, next_stage_id, 'pending'
      WHERE NOT EXISTS (
        SELECT 1 FROM public.batch_stages
        WHERE batch_id = NEW.batch_id AND stage_id = next_stage_id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-creating next stage
DROP TRIGGER IF EXISTS auto_create_next_stage_trigger ON public.batch_stages;
CREATE TRIGGER auto_create_next_stage_trigger
  AFTER UPDATE ON public.batch_stages
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_next_stage();