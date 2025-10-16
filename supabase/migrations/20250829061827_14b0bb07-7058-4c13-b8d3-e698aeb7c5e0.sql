-- Enable RLS on environmental_thresholds table if not already enabled
ALTER TABLE public.environmental_thresholds ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for environmental_thresholds
CREATE POLICY "Users can view environmental thresholds" 
ON public.environmental_thresholds 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins and managers can manage environmental thresholds" 
ON public.environmental_thresholds 
FOR ALL 
USING (get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text, 'environmental_tech'::text]))
WITH CHECK (auth.uid() = created_by OR get_user_role() = ANY (ARRAY['admin'::text, 'qa_manager'::text, 'cultivation_lead'::text, 'environmental_tech'::text]));