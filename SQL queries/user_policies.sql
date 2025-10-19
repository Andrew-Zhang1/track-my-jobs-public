
-- Job Applications
CREATE POLICY "Users can view own job applications"
ON job_applications FOR SELECT
USING (auth.uid() IS NOT NULL AND
       (auth.uid() = user_id OR auth.uid() = '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'));

CREATE POLICY "Users can insert own job applications"
ON job_applications FOR INSERT
WITH CHECK (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
            auth.uid() = user_id);

CREATE POLICY "Users can update own job applications"
ON job_applications FOR UPDATE
USING (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
       auth.uid() = user_id)
WITH CHECK (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
           auth.uid() = user_id);

CREATE POLICY "Users can delete own job applications"
ON job_applications FOR DELETE
USING (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
       auth.uid() = user_id);

-- Recruiter Engagements
CREATE POLICY "Users can view own recruiter engagements"
ON recruiter_engagements FOR SELECT
USING (auth.uid() IS NOT NULL AND
       (auth.uid() = user_id OR auth.uid() = '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'));

CREATE POLICY "Users can insert own recruiter engagements"
ON recruiter_engagements FOR INSERT
WITH CHECK (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
            auth.uid() = user_id);

CREATE POLICY "Users can update own recruiter engagements"
ON recruiter_engagements FOR UPDATE
USING (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
       auth.uid() = user_id)
WITH CHECK (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
           auth.uid() = user_id);

CREATE POLICY "Users can delete own recruiter engagements"
ON recruiter_engagements FOR DELETE
USING (auth.uid() NOT IN ('4d0f8c33-e160-4c8e-ab99-49dce6adbcd4') AND
       auth.uid() = user_id);

-- ======= RESULTS =======
-- ✅ Demo user: Can view demo data, cannot create/edit/delete anything
-- ✅ Regular users: Full access to own data, unchanged behavior
-- ✅ Single set of policies - no conflicts
-- ✅ Clean repo - this file documents the setup but isn't ongoing maintenance
