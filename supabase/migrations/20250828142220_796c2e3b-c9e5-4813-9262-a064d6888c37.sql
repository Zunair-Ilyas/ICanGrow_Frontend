-- Fix RLS policies to allow demo user to insert data
CREATE POLICY "Demo user can insert QMS records" ON public.qms_records
  FOR INSERT WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can insert team assignments" ON public.qms_team_assignments
  FOR INSERT WITH CHECK (assigned_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can insert schedules" ON public.qms_schedules
  FOR INSERT WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can insert CAPA records" ON public.capa_records
  FOR INSERT WITH CHECK (created_by = '00000000-0000-4000-8000-000000000001'::uuid);

CREATE POLICY "Demo user can insert deviations" ON public.deviations
  FOR INSERT WITH CHECK (reported_by = '00000000-0000-4000-8000-000000000001'::uuid);