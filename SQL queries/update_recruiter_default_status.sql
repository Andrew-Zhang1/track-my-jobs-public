-- Migration to update default status for recruiter_engagements from 'engaged' to 'not yet engaged'
-- This ensures new recruiter records start with the 'not yet engaged' status

-- Update the table default
ALTER TABLE public.recruiter_engagements
ALTER COLUMN status SET DEFAULT 'not yet engaged';

-- Update existing records that are currently 'engaged' (only if they don't have engagement dates)
UPDATE public.recruiter_engagements
SET status = 'not yet engaged', updated_at = now()
WHERE status = 'engaged' AND engagement_date IS NULL;

-- Add a comment to document the change
COMMENT ON COLUMN public.recruiter_engagements.status IS 'Engagement status: not yet engaged, engaged, followed up once, followed up twice, ignored';
