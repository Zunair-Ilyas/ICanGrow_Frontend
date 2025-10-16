-- Create strains table
CREATE TABLE public.strains (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  genetics TEXT,
  flowering_time_days INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(name)
);

-- Enable RLS on strains
ALTER TABLE public.strains ENABLE ROW LEVEL SECURITY;

-- Create cycle_strains junction table
CREATE TABLE public.cycle_strains (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  growth_cycle_id UUID NOT NULL REFERENCES public.growth_cycles(id) ON DELETE CASCADE,
  strain_id UUID NOT NULL REFERENCES public.strains(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(growth_cycle_id, strain_id)
);

-- Enable RLS on cycle_strains
ALTER TABLE public.cycle_strains ENABLE ROW LEVEL SECURITY;

-- Add strain_id to batches table
ALTER TABLE public.batches ADD COLUMN strain_id UUID REFERENCES public.strains(id);

-- Create indexes for performance
CREATE INDEX idx_cycle_strains_growth_cycle_id ON public.cycle_strains(growth_cycle_id);
CREATE INDEX idx_cycle_strains_strain_id ON public.cycle_strains(strain_id);
CREATE INDEX idx_batches_strain_id ON public.batches(strain_id);

-- RLS Policies for strains
CREATE POLICY "Users can view strains" ON public.strains
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create strains" ON public.strains
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update strains they created or admins" ON public.strains
  FOR UPDATE USING (auth.uid() = created_by OR is_admin());

-- RLS Policies for cycle_strains
CREATE POLICY "Users can view cycle strains" ON public.cycle_strains
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can manage cycle strains" ON public.cycle_strains
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.growth_cycles 
      WHERE id = growth_cycle_id 
      AND (created_by = auth.uid() OR get_user_role() = ANY(ARRAY['admin', 'cultivation_lead']))
    )
  );

-- Migrate existing strain data from batches
INSERT INTO public.strains (name, created_by, created_at)
SELECT DISTINCT 
  CASE 
    WHEN strain IS NULL OR trim(strain) = '' THEN 'Unknown'
    ELSE trim(strain)
  END as name,
  created_by,
  min(created_at) as created_at
FROM public.batches 
WHERE strain IS NOT NULL AND trim(strain) != ''
GROUP BY 
  CASE 
    WHEN strain IS NULL OR trim(strain) = '' THEN 'Unknown'
    ELSE trim(strain)
  END, 
  created_by
ON CONFLICT (name) DO NOTHING;

-- Insert strain data from growth_cycles
INSERT INTO public.strains (name, created_by, created_at)
SELECT DISTINCT 
  CASE 
    WHEN strain_name IS NULL OR trim(strain_name) = '' THEN 'Unknown'
    ELSE trim(strain_name)
  END as name,
  gc.created_by,
  min(gc.created_at) as created_at
FROM public.growth_cycles gc
CROSS JOIN LATERAL unnest(gc.strains) as strain_name
WHERE gc.strains IS NOT NULL AND array_length(gc.strains, 1) > 0
GROUP BY 
  CASE 
    WHEN strain_name IS NULL OR trim(strain_name) = '' THEN 'Unknown'
    ELSE trim(strain_name)
  END, 
  gc.created_by
ON CONFLICT (name) DO NOTHING;

-- Update batches to reference strain_id
UPDATE public.batches 
SET strain_id = s.id
FROM public.strains s
WHERE CASE 
  WHEN batches.strain IS NULL OR trim(batches.strain) = '' THEN 'Unknown'
  ELSE trim(batches.strain)
END = s.name;

-- Create cycle_strains relationships from growth_cycles.strains array
INSERT INTO public.cycle_strains (growth_cycle_id, strain_id, is_primary)
SELECT DISTINCT 
  gc.id as growth_cycle_id,
  s.id as strain_id,
  ROW_NUMBER() OVER (PARTITION BY gc.id ORDER BY s.name) = 1 as is_primary
FROM public.growth_cycles gc
CROSS JOIN LATERAL unnest(gc.strains) as strain_name
JOIN public.strains s ON s.name = CASE 
  WHEN strain_name IS NULL OR trim(strain_name) = '' THEN 'Unknown'
  ELSE trim(strain_name)
END
WHERE gc.strains IS NOT NULL AND array_length(gc.strains, 1) > 0;

-- Add updated_at trigger for strains
CREATE TRIGGER update_strains_updated_at
  BEFORE UPDATE ON public.strains
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();