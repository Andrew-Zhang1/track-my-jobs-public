-- Test data for job_applications table
INSERT INTO public.job_applications (job_url, role_name, company, location, employment_type, priority, listing_date, expiry_date, role_summary, skills, status) VALUES
('https://company.com/jobs/1', 'Software Engineer', 'Tech Solutions', 'New York, NY', 'full-time', 'high', '2024-01-01', '2024-02-01', 'Developing new features.', '{"React", "Node.js"}', 'applied'),
('https://company.com/jobs/2', 'Product Manager', 'Innovate Inc.', 'San Francisco, CA', 'full-time', 'medium', '2024-01-05', '2024-02-05', 'Managing product lifecycle.', '{"Agile", "JIRA"}', 'interviewing'),
('https://company.com/jobs/3', 'UX Designer', 'Creative Minds', 'Remote', 'contract', 'high', '2024-01-10', '2024-01-25', 'Designing user interfaces.', '{"Figma", "Sketch"}', 'not yet applied'),
('https://company.com/jobs/4', 'Data Scientist', 'Data Driven Co.', 'Austin, TX', 'full-time', 'medium', '2024-01-12', '2024-02-12', 'Analyzing large datasets.', '{"Python", "SQL"}', 'rejected'),
('https://company.com/jobs/5', 'DevOps Engineer', 'Cloud Services', 'Seattle, WA', 'full-time', 'high', '2024-01-15', '2024-02-15', 'Managing cloud infrastructure.', '{"AWS", "Docker"}', 'not yet applied');

-- Test data for recruiter_engagements table
INSERT INTO public.recruiter_engagements (company, recruiter_name, priority, last_contact_date, status) VALUES
('Talent Finders', 'John Doe', 'high', '2024-01-10', 'engaged'),
('HR Solutions', 'Jane Smith', 'medium', '2024-01-12', 'engaged'),
('Recruit Right', 'Peter Jones', 'high', '2024-01-08', 'ignored'),
('Staffing Co.', 'Mary Williams', 'low', '2024-01-15', 'engaged'),
('Hire Up', 'David Brown', 'medium', '2024-01-05', 'ignored');
