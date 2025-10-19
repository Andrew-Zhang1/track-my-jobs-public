-- Add date columns to track specific timing of applications and engagements
-- Add application_date to job_applications table
ALTER TABLE public.job_applications
ADD COLUMN application_date date NULL;

-- Add engagement_date to recruiter_engagements table
ALTER TABLE public.recruiter_engagements
ADD COLUMN engagement_date date NULL;
