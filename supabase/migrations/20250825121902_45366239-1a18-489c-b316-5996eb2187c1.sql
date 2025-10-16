-- Create demo user if it doesn't exist
DO $$
BEGIN
  -- First check if the demo user already exists
  IF NOT EXISTS (
    SELECT 1 FROM auth.users 
    WHERE email = 'demo@icanngrow.co.za'
  ) THEN
    -- Insert demo user into auth.users
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      '123e4567-e89b-12d3-a456-426614174000'::uuid,
      'authenticated',
      'authenticated',
      'demo@icanngrow.co.za',
      crypt('BlueDream@1', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider": "email", "providers": ["email"]}',
      '{"full_name": "Demo User"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    );

    -- Insert corresponding profile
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