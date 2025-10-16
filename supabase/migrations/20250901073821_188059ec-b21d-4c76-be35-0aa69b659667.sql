-- Fix RLS policies for clients table - remove blocking policy and ensure proper access

-- Drop the problematic "deny all" policy that's blocking client creation
DROP POLICY IF EXISTS "Deny anonymous access to clients" ON public.clients;

-- Ensure we have a policy that allows authenticated users to view clients
DROP POLICY IF EXISTS "Procurement roles can view clients" ON public.clients;
CREATE POLICY "Authenticated users can view clients" 
ON public.clients 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Ensure the insert policy allows demo users
DROP POLICY IF EXISTS "Users can create own clients" ON public.clients;
CREATE POLICY "Users can create clients" 
ON public.clients 
FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL AND 
  (auth.uid() = created_by OR created_by = '00000000-0000-4000-8000-000000000001'::uuid)
);