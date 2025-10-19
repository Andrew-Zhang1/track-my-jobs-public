-- Add notes/comments column to both tables for user commentary
ALTER TABLE public.job_applications
ADD COLUMN notes text NULL;

ALTER TABLE public.recruiter_engagements
ADD COLUMN notes text NULL;
