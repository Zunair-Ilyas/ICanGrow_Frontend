-- Create or update function to handle demo user profile creation
CREATE OR REPLACE FUNCTION public.handle_demo_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Check if this is the demo user
  IF NEW.email = 'demo@icanngrow.co.za' THEN
    -- Insert or update demo user profile with admin role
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
      gen_random_uuid(),
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Demo User'),
      'admin',
      true,
      'active',
      'Cape Town Facility',
      '',
      NOW(),
      NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
      full_name = COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Demo User'),
      role = 'admin',
      email_verified = true,
      status = 'active',
      facility = 'Cape Town Facility',
      updated_at = NOW();
  ELSE
    -- Handle regular user profile creation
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
      gen_random_uuid(),
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
      'grower',
      false,
      'pending',
      '',
      '',
      NOW(),
      NOW()
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to handle new user profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_demo_user_profile();