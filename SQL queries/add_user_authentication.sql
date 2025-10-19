-- Add user authentication and isolation
-- Migration to add user_id columns and RLS policies for user data isolation

-- Add user_id column to job_applications table
ALTER TABLE job_applications
ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to recruiter_engagements table
ALTER TABLE recruiter_engagements
ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Enable Row Level Security on both tables
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE recruiter_engagements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for job_applications
-- Policy for selecting (viewing) own data
CREATE POLICY "Users can view own job applications"
ON job_applications FOR SELECT
USING (auth.uid() = user_id);

-- Policy for inserting own data
CREATE POLICY "Users can insert own job applications"
ON job_applications FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy for updating own data
CREATE POLICY "Users can update own job applications"
ON job_applications FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy for deleting own data
CREATE POLICY "Users can delete own job applications"
ON job_applications FOR DELETE
USING (auth.uid() = user_id);

-- Create RLS policies for recruiter_engagements
-- Policy for selecting (viewing) own data
CREATE POLICY "Users can view own recruiter engagements"
ON recruiter_engagements FOR SELECT
USING (auth.uid() = user_id);

-- Policy for inserting own data
CREATE POLICY "Users can insert own recruiter engagements"
ON recruiter_engagements FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy for updating own data
CREATE POLICY "Users can update own recruiter engagements"
ON recruiter_engagements FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy for deleting own data
CREATE POLICY "Users can delete own recruiter engagements"
ON recruiter_engagements FOR DELETE
USING (auth.uid() = user_id);

-- Create index for better performance on user_id queries
CREATE INDEX idx_job_applications_user_id ON job_applications(user_id);
CREATE INDEX idx_recruiter_engagements_user_id ON recruiter_engagements(user_id);

-- NOTE: Run this migration in Supabase SQL Editor after enabling Authentication
-- Then run the data migration script below to assign existing data to the admin user

-- Data Migration: Assign existing workflows to admin user (andrewz9603@gmail.com)
-- NOTE: This will be handled programmatically by the data migration component in the app

-- The migration will:
-- 1. Check if andrewz9603@gmail.com exists in auth.users
-- 2. If exists, get the user ID
-- 3. If not exists, create the user account
-- 4. Assign all workflows with NULL user_id to this user

-- This ensures existing data belongs to the admin user without manual intervention
