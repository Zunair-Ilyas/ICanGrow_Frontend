-- Fix RLS policies for daily logs to support demo user
-- Allow demo user (00000000-0000-4000-8000-000000000001) to create daily logs even when auth.uid() is null

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Role-based daily logs creation" ON daily_logs;
DROP POLICY IF EXISTS "Role-based daily logs access" ON daily_logs;  
DROP POLICY IF EXISTS "Users can manage daily logs they created" ON daily_logs;

-- Recreate policies with demo user support
CREATE POLICY "Role-based daily logs creation" ON daily_logs
FOR INSERT 
WITH CHECK (
  -- Allow demo user to create logs
  (logged_by = '00000000-0000-4000-8000-000000000001'::uuid) OR
  -- Original authenticated user logic
  (
    (auth.uid() = logged_by) AND 
    (
      ((get_user_role() = 'grower') AND (EXISTS (
        SELECT 1 FROM user_batch_assignments
        WHERE user_batch_assignments.batch_id = daily_logs.batch_id 
          AND user_batch_assignments.user_id = auth.uid() 
          AND user_batch_assignments.is_active = true
      ))) OR 
      (get_user_role() = ANY (ARRAY['cultivation_lead', 'admin']))
    )
  )
);

CREATE POLICY "Role-based daily logs access" ON daily_logs
FOR SELECT 
USING (
  -- Allow demo user to view logs they created
  (logged_by = '00000000-0000-4000-8000-000000000001'::uuid) OR
  -- Original authenticated user logic
  (
    (get_user_role() = ANY (ARRAY['admin', 'cultivation_lead', 'qa_manager'])) OR 
    (
      (get_user_role() = 'grower') AND 
      (EXISTS (
        SELECT 1 FROM user_batch_assignments
        WHERE user_batch_assignments.batch_id = daily_logs.batch_id 
          AND user_batch_assignments.user_id = auth.uid() 
          AND user_batch_assignments.is_active = true
      ))
    ) OR 
    (auth.uid() = logged_by)
  )
);

CREATE POLICY "Users can manage daily logs they created" ON daily_logs
FOR ALL 
USING (
  -- Allow demo user to manage logs they created
  (logged_by = '00000000-0000-4000-8000-000000000001'::uuid) OR
  -- Original authenticated user logic
  (
    (auth.uid() = logged_by) OR 
    (get_user_role() = ANY (ARRAY['admin', 'cultivation_lead']))
  )
) 
WITH CHECK (
  -- Allow demo user to create/update logs
  (logged_by = '00000000-0000-4000-8000-000000000001'::uuid) OR
  -- Original authenticated user logic
  (
    (auth.uid() = logged_by) AND 
    (
      (get_user_role() = ANY (ARRAY['admin', 'cultivation_lead'])) OR 
      (
        (get_user_role() = 'grower') AND 
        user_can_access_batch(batch_id)
      )
    )
  )
);