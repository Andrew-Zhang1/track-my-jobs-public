-- Add URL field to recruiter_engagements table
ALTER TABLE public.recruiter_engagements
ADD COLUMN recruiter_url text NULL;
