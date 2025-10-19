# Database Schema Documentation

## Overview
This document describes the current database schema for the Job Application Tracking system using Supabase PostgreSQL.

## Tables

### 1. `job_applications`
Primary table for tracking all job applications and their status.

#### Core Schema
```sql
create table public.job_applications (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone not null default now(),
  job_url text null,
  role_name text null,
  company text null,
  location text null,
  employment_type text null,
  priority text null,
  listing_date date null,
  expiry_date date null,
  application_date date null,
  role_summary text null,
  skills text[] null,
  status text null default 'not yet applied'::text,
  notes text null,
  constraint job_applications_pkey primary key (id)
) TABLESPACE pg_default;
```

#### Columns
- **id**: UUID primary key (auto-generated)
- **created_at**: Timestamp with timezone (auto-generated)
- **job_url**: URL to the job posting
- **role_name**: Job title/role position
- **company**: Company name
- **location**: Work location
- **employment_type**: Type of employment (full-time, part-time, contract, freelance, internship)
- **priority**: Priority level (high, medium, low)
- **listing_date**: When the job was posted
- **expiry_date**: When the application period ends
- **application_date**: Date when the application was submitted
- **role_summary**: Brief description of the role
- **skills**: Array of required/matching skills
- **status**: Current application status (defaults to 'not yet applied')
- **notes**: Free-text field for additional notes and commentary

### 2. `recruiter_engagements`
Table for tracking interactions with recruiters.

#### Core Schema
```sql
create table public.recruiter_engagements (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone not null default now(),
  company text null,
  recruiter_name text null,
  recruiter_url text null,
  priority text null,
  last_contact_date date null,
  engagement_date date null,
  status text null default 'not yet engaged'::text,
  notes text null,
  constraint recruiter_engagements_pkey primary key (id)
) TABLESPACE pg_default;
```

#### Columns
- **id**: UUID primary key (auto-generated)
- **created_at**: Timestamp with timezone (auto-generated)
- **company**: Company the recruiter represents
- **recruiter_name**: Recruiter contact name
- **recruiter_url**: URL to recruiter's profile (e.g., LinkedIn)
- **priority**: Priority of this engagement
- **last_contact_date**: Date of last interaction
- **engagement_date**: Date when the recruitment engagement was initiated
- **status**: Engagement status (not yet engaged, engaged, followed up once, followed up twice, ignored)
- **notes**: Free-text field for additional notes and commentary

## TypeScript Types
File: `src/types/workflow.ts`

### Core Interfaces
```typescript
export type Priority = 'high' | 'medium' | 'low';

export type JobApplicationStatus =
  | 'not yet applied'
  | 'applied'
  | 'interviewing'
  | 'rejected';

export type RecruiterStatus =
  | 'not yet engaged'
  | 'engaged'
  | 'followed up once'
  | 'followed up twice'
  | 'ignored';

export type EmploymentType =
  | 'full-time'
  | 'part-time'
  | 'contract'
  | 'freelance'
  | 'internship';

export interface JobApplication {
  id: string;
  type: 'job-application';
  url: string;
  roleName: string;
  roleSummary: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  skillsRequired: string[];
  priority: Priority;
  status: JobApplicationStatus;
  expiryDate: Date;
  listingDate: Date;
  applicationDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecruiterEngagement {
  id: string;
  type: 'recruiter-engagement';
  companyName: string;
  recruiterName: string;
  status: RecruiterStatus;
  lastContactDate: Date;
  engagementDate?: Date;
  priority: Priority;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## Database Status Values

### Job Application Statuses
- `not yet applied` - Default state
- `applied` - Application submitted
- `interviewing` - In interview process
- `rejected` - Application rejected

### Recruiter Engagement Statuses
- `not yet engaged` - Default status, initial state before communication (new)
- `engaged` - Active communication
- `followed up once` - Initial follow-up sent
- `followed up twice` - Second follow-up sent
- `ignored` - No interaction desired

### Priority Levels
- `high` - High priority
- `medium` - Medium priority
- `low` - Low priority

## Migration History

### Migration Files
- **`add_date_columns.sql`**: Adds application_date and engagement_date for tracking specific timing
- **`add_status_column.sql`**: Adds status columns to existing tables
- **`add_recruiter_url.sql`**: Adds recruiter_url column to recruiter_engagements table
- **`add_notes_column.sql`**: Adds notes column to both job_applications and recruiter_engagements tables
- **`update_recruiter_default_status.sql`**: Changes default recruiter engagement status from 'engaged' to 'not yet engaged'
- **`test_data.sql`**: Contains seed data for testing and development

### Key Changes
1. **Date Tracking Enhancement**: Added `application_date` to job_applications and `engagement_date` to recruiter_engagements for precise timeline tracking
2. **Status Column Addition**: Added `status` column to both tables with appropriate default values
3. **Data Types**: Consistent use of UUID for primary keys, text[] for skills array
4. **Timestamps**: Automatic `created_at` and `updated_at` fields
5. **Constraints**: Primary key constraints on `id` fields

## File References

### Database Files
- `add_date_columns.sql` - Adds application_date and engagement_date columns for precise timeline tracking
- `add_status_column.sql` - Schema migration changes
- `test_data.sql` - Sample data and column verification
- `src/lib/supabaseClient.ts` - Database connection configuration
- `src/types/workflow.ts` - TypeScript type definitions

## Data Relationships

### Entity Relationship Diagram (Simplified)
```
job_applications (main entity)
├── Has skills (array)
├── Has status
└── Has priority

recruiter_engagements (secondary entity)
├── Associated with company
├── Has priority
└── Has status
```

## Common Usage Patterns

### Inserting New Job Application (with application_date)
```sql
INSERT INTO job_applications (
  job_url, role_name, company, location,
  employment_type, priority, listing_date,
  expiry_date, application_date, role_summary, skills
) VALUES (
  'https://example.com/job/123',
  'Senior Developer',
  'Tech Corp',
  'Remote',
  'full-time',
  'high',
  '2024-01-01',
  '2024-03-01',
  '2024-01-15',
  'Building web applications',
  '{"React", "Node.js", "TypeScript"}'
);
```

### Inserting New Recruiter Engagement (with engagement_date)
```sql
INSERT INTO recruiter_engagements (
  company, recruiter_name, priority, engagement_date
) VALUES (
  'Tech Corp',
  'Jane Smith',
  'high',
  '2024-01-10'
);
```

### Updating Status
```sql
UPDATE job_applications
SET status = 'applied', updated_at = now()
WHERE id = 'your-uuid-here';
```

## Maintenance Notes

### Schema Updates
1. Apply changes in Supabase dashboard first
2. Test changes with small dataset
3. Update this documentation
4. Modify TypeScript types accordingly
5. Update test data if needed

### Backup Strategy
- Regular exports of schema from Supabase
- Keep migration files version controlled
- Document all schema changes

## Contact/Maintenance
Keep this file updated when making schema changes to ensure:
- New developers understand the database structure
- Consistency between Supabase and code
- Accurate documentation for future maintenance
