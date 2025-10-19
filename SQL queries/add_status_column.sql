-- Add status column to job_applications table
ALTER TABLE public.job_applications
ADD COLUMN status text NULL DEFAULT 'not yet applied';

-- Add status column to recruiter_engagements table
ALTER TABLE public.recruiter_engagements
ADD COLUMN status text NULL DEFAULT 'engaged';

-- Fix Row Level Security policies to allow anonymous users to update records
-- Enable RLS first (it's usually enabled by default)
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiter_engagements ENABLE ROW LEVEL SECURITY;

-- Create policies that allow anonymous users to do anything (for development)
-- Remove existing restrictive policies if any
DROP POLICY IF EXISTS "Enable all operations for anon" ON public.job_applications;
DROP POLICY IF EXISTS "Enable all operations for anon" ON public.recruiter_engagements;

-- Create new permissive policies
CREATE POLICY "Enable all operations for anon" ON public.job_applications
    FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Enable all operations for anon" ON public.recruiter_engagements
    FOR ALL USING (true) WITH CHECK (true);
