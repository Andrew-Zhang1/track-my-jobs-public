export type Priority = 'high' | 'medium';

export type JobApplicationStatus = 'not yet applied' | 'applied' | 'pre-interview checks' | 'interviewing' | 'rejected' | 'archived';
export type RecruiterStatus = 'not yet engaged' | 'engaged' | 'followed up once' | 'followed up twice' | 'ignored' | 'archived';

export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'freelance' | 'internship';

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
  recruiterUrl?: string;
  status: RecruiterStatus;
  lastContactDate: Date;
  engagementDate?: Date;
  priority: Priority;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Workflow = JobApplication | RecruiterEngagement;

export interface DashboardMetrics {
  notYetApplied: number;
  applied: number;
  nearingExpiry: number;
  staleRecruiters: number;
  totalActive: number;
  thisWeekActivity: number;
}
