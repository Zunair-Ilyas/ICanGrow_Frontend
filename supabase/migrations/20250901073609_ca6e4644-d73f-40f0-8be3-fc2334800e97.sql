-- Fix RLS policies for clients table to allow proper client creation

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins have full client access" ON public.clients;
DROP POLICY IF EXISTS "Deny anonymous access to clients" ON public.clients;
DROP POLICY IF EXISTS "Procurement roles can view clients" ON public.clients;
DROP POLICY IF EXISTS "Users can create own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can manage own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can update own clients" ON public.clients;

-- Create comprehensive RLS policies for clients table
CREATE POLICY "Authenticated users can create clients" 
ON public.clients 
FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL AND 
  auth.uid() = created_by
);

CREATE POLICY "Users can view all clients" 
ON public.clients 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update clients they created" 
ON public.clients 
FOR UPDATE 
USING (
  auth.uid() IS NOT NULL AND 
  (auth.uid() = created_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']))
)
WITH CHECK (
  auth.uid() IS NOT NULL AND 
  (auth.uid() = created_by OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead', 'qa_manager']))
);

CREATE POLICY "Admins can delete clients" 
ON public.clients 
FOR DELETE 
USING (get_user_role() = ANY(ARRAY['admin', 'cultivation_lead']));

-- Allow demo user (system user) to create clients
CREATE POLICY "System user can manage clients" 
ON public.clients 
FOR ALL 
USING (created_by = '00000000-0000-4000-8000-000000000001'::uuid OR auth.uid() = '00000000-0000-4000-8000-000000000001'::uuid)
WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid OR auth.uid() = '00000000-0000-4000-8000-000000000001'::uuid);