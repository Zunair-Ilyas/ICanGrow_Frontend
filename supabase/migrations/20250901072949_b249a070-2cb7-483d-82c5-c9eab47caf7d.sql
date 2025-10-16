-- Improve security of SECURITY DEFINER functions by adding proper input validation and constraints
-- These functions need SECURITY DEFINER to read user roles for RLS policies, but we can make them more secure

-- Update get_user_role function with better security practices
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid DEFAULT auth.uid())
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only return role for the requesting user or if user is admin
  SELECT 
    CASE 
      WHEN user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.user_id = auth.uid() 
        AND profiles.role = 'admin'
      ) THEN profiles.role::text
      ELSE NULL
    END
  FROM public.profiles 
  WHERE profiles.user_id = get_user_role.user_id 
  LIMIT 1;
$$;

-- Update is_admin function with better security practices  
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only check admin status for the requesting user
  SELECT EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE profiles.user_id = COALESCE(is_admin.user_id, auth.uid())
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
      -- Additional security: only allow checking own admin status unless already admin
      AND (is_admin.user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles p2 
        WHERE p2.user_id = auth.uid() AND p2.role = 'admin'
      ))
  );
$$;

-- Update user_can_access_batch function with better security
CREATE OR REPLACE FUNCTION public.user_can_access_batch(batch_id uuid, user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only allow checking access for the requesting user
  SELECT CASE 
    WHEN user_id != auth.uid() AND NOT EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
    ) THEN false
    WHEN public.get_user_role(user_id) IN ('admin', 'cultivation_lead', 'qa_manager') THEN true
    WHEN public.get_user_role(user_id) = 'grower' THEN EXISTS (
      SELECT 1 FROM public.user_batch_assignments 
      WHERE user_batch_assignments.batch_id = user_can_access_batch.batch_id 
        AND user_batch_assignments.user_id = user_can_access_batch.user_id 
        AND is_active = true
    )
    WHEN public.get_user_role(user_id) = 'packaging_dispatch' THEN EXISTS (
      SELECT 1 FROM public.batches 
      WHERE id = user_can_access_batch.batch_id 
        AND current_stage IN ('packaging', 'harvest')
    )
    ELSE false
  END;
$$;

-- Update user_can_advance_stage function with better security
CREATE OR REPLACE FUNCTION public.user_can_advance_stage(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only allow checking for the requesting user
  SELECT CASE
    WHEN user_id != auth.uid() AND NOT EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
    ) THEN false
    ELSE public.get_user_role(user_id) IN ('admin', 'cultivation_lead')
  END;
$$;

-- Update user_can_approve_qa function with better security
CREATE OR REPLACE FUNCTION public.user_can_approve_qa(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Only allow checking for the requesting user
  SELECT CASE
    WHEN user_id != auth.uid() AND NOT EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.user_id = auth.uid() AND profiles.role = 'admin'
    ) THEN false
    ELSE public.get_user_role(user_id) IN ('admin', 'qa_manager')
  END;
$$;

-- Add security comment to document why these functions need SECURITY DEFINER
COMMENT ON FUNCTION public.get_user_role(uuid) IS 'SECURITY DEFINER required to read user roles for RLS policies. Includes access control to prevent unauthorized role checking.';
COMMENT ON FUNCTION public.is_admin(uuid) IS 'SECURITY DEFINER required to check admin status for RLS policies. Includes access control to prevent unauthorized admin status checking.';
COMMENT ON FUNCTION public.user_can_access_batch(uuid, uuid) IS 'SECURITY DEFINER required to check batch access permissions for RLS policies. Includes access control to prevent unauthorized permission checking.';
COMMENT ON FUNCTION public.user_can_advance_stage(uuid) IS 'SECURITY DEFINER required to check stage advancement permissions for RLS policies. Includes access control to prevent unauthorized permission checking.';
COMMENT ON FUNCTION public.user_can_approve_qa(uuid) IS 'SECURITY DEFINER required to check QA approval permissions for RLS policies. Includes access control to prevent unauthorized permission checking.';