-- Update existing demo user profile or create if not exists
DO $$
BEGIN
  -- Check if demo profile exists and update it
  IF EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = '123e4567-e89b-12d3-a456-426614174000'::uuid
  ) THEN
    -- Update existing profile
    UPDATE public.profiles SET
      full_name = 'Demo User',
      role = 'admin',
      email_verified = true,
      status = 'active',
      facility = 'Cape Town Facility',
      updated_at = NOW()
    WHERE user_id = '123e4567-e89b-12d3-a456-426614174000'::uuid;
  ELSE
    -- Insert new profile if it doesn't exist
    INSERT INTO public.profiles (
      id,
      user_id,
      full_name,
      role,
      email_verified,
      status,
      facility,
      invitation_token,
      created_at,
      updated_at
    ) VALUES (
      '223e4567-e89b-12d3-a456-426614174001'::uuid,
      '123e4567-e89b-12d3-a456-426614174000'::uuid,
      'Demo User',
      'admin',
      true,
      'active',
      'Cape Town Facility',
      '',
      NOW(),
      NOW()
    );
  END IF;
END
$$;