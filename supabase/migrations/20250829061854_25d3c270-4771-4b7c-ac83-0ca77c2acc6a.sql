-- Drop existing restrictive policies and create more permissive ones
DROP POLICY IF EXISTS "Users can view environmental thresholds" ON public.environmental_thresholds;
DROP POLICY IF EXISTS "Admins and managers can manage environmental thresholds" ON public.environmental_thresholds;

-- Create more permissive policies for environmental thresholds
CREATE POLICY "Anyone can view environmental thresholds" 
ON public.environmental_thresholds 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can manage environmental thresholds" 
ON public.environmental_thresholds 
FOR ALL 
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);