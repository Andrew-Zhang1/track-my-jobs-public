-- Demo Account Seed Data
-- Populates demo account with realistic job applications and recruiter engagements
-- Demo User UUID: 4d0f8c33-e160-4c8e-ab99-49dce6adbcd4

-- ======= Demo Job Applications =======

INSERT INTO job_applications (
  job_url, role_name, company, location, employment_type, priority,
  listing_date, expiry_date, application_date, role_summary, skills, status, notes, user_id
) VALUES
('https://careers.techcorp.com/jobs/senior-developer-001', 'Senior Full Stack Developer', 'TechCorp Solutions', 'San Francisco, CA', 'full-time', 'high', '2024-12-01', '2025-02-01', '2024-12-15', 'Building scalable web applications using React, Node.js, and PostgreSQL. Leading development team.', '{"React", "Node.js", "TypeScript", "PostgreSQL"}', 'interviewing', 'Completed 3 rounds of technical interviews. Great cultural fit.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://jobs.platform.io/backend-engineer-002', 'Backend Engineer', 'Platform.io', 'Remote', 'full-time', 'high', '2024-11-20', '2025-01-20', '2024-11-28', 'Designing and implementing REST APIs and microservices architecture.', '{"Go", "Kubernetes", "AWS", "Redis"}', 'applied', 'Submitted application with portfolio and code samples.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://careers.innovate.com/product-manager-003', 'Product Manager', 'Innovate Labs', 'New York, NY', 'full-time', 'medium', '2024-11-15', '2025-01-15', '2024-11-22', 'Driving product strategy and working with cross-functional teams.', '{"Product Strategy", "Agile", "Data Analysis", "Jira"}', 'interviewing', 'Scheduled phone screen next week.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://tech.startupjobs.dev/devops-004', 'DevOps Engineer', 'StartupTech', 'Austin, TX', 'full-time', 'high', '2024-11-10', '2025-01-10', '2024-11-18', 'Managing cloud infrastructure and CI/CD pipelines.', '{"AWS", "Terraform", "Docker", "Jenkins"}', 'applied', 'Strong match with my experience at previous startup.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://careers.dataplatform.co/analytics-engineer-005', 'Data Engineer', 'DataPlatform Inc.', 'Seattle, WA', 'contract', 'medium', '2024-11-05', '2025-01-05', NULL, 'Building data pipelines and ETL processes for analytics.', '{"Python", "Apache Airflow", "Snowflake", "SQL"}', 'not yet applied', 'Role looks interesting, need to update resume first.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://jobs.designstudio.com/ux-designer-006', 'UX/UI Designer', 'Design Studio', 'Los Angeles, CA', 'part-time', 'low', '2024-10-28', '2024-12-28', NULL, 'Creating user-centered designs for mobile and web applications.', '{"Figma", "Adobe XD", "Prototyping", "User Research"}', 'not yet applied', 'Good side opportunity if I see it again.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://techcareers.globalco.sales-manager', 'Sales Development Manager', 'Global Tech Corp', 'Chicago, IL', 'full-time', 'low', '2024-10-15', '2024-12-15', '2024-10-25', 'Building and managing sales development organization.', '{"CRM", "Salesforce", "Lead Generation", "Cold Outreach"}', 'rejected', 'Position required more sales experience than I have.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('https://startup.jobs.com/marketing-specialist-008', 'Digital Marketing Specialist', 'Growth Startup', 'Remote', 'full-time', 'medium', '2024-10-01', '2024-12-01', '2024-10-10', 'Developing digital marketing campaigns and analyzing performance.', '{"Google Analytics", "SEO", "Content Marketing", "PPC"}', 'applied', 'Perfect fit for remote work and my skill set.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4');

-- ======= Demo Recruiter Engagements =======

INSERT INTO recruiter_engagements (
  company, recruiter_name, recruiter_url, priority, last_contact_date,
  engagement_date, status, notes, user_id
) VALUES
('Talent Solutions Agency', 'Sarah Johnson', 'https://linkedin.com/in/sarah-johnson-recruiter', 'high', '2024-12-10', '2024-12-01', 'engaged', 'Very responsive, sent over 3 job opportunities this month.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('Tech Hunters Inc.', 'Michael Chen', 'https://linkedin.com/in/michael-chen-technical-recruiter', 'high', '2024-12-15', '2024-11-20', 'followed up once', 'Followed up on my response to his outreach.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('Engineering Staffing Ltd.', 'Emma Davis', 'https://linkedin.com/in/emma-davis-engineering-recruiter', 'medium', '2024-12-05', '2024-11-15', 'followed up twice', 'Sent two follow-ups, no response yet.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('Startup Connections', 'James Wilson', NULL, 'medium', '2024-11-28', '2024-10-25', 'engaged', 'Provided leads for 2 freelance projects.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('Corporate HR Partners', 'Lisa Brown', 'https://linkedin.com/in/lisa-brown-hr-partner', 'low', '2024-11-20', '2024-10-15', 'ignored', 'Multiple generic outreach emails - not worth engaging.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4'),

('Finance Technology Group', 'David Miller', NULL, 'high', '2024-12-12', '2024-12-05', 'not yet engaged', 'Planning to connect with this week for fintech opportunities.', '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4');

-- ======= Verification Query =======
-- You can run this to verify the demo data was inserted correctly:
-- SELECT COUNT(*) as total_jobs FROM job_applications WHERE user_id = '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4';
-- SELECT COUNT(*) as total_rec FROM recruiter_engagements WHERE user_id = '4d0f8c33-e160-4c8e-ab99-49dce6adbcd4';
