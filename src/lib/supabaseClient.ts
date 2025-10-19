import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and Anon Key must be defined in the .env file");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface JobApplication {
  id?: string;
  job_url: string;
  role_name: string;
  company: string;
  location: string;
  employment_type: string;
  priority: string;
  listing_date: string;
  expiry_date: string;
  role_summary: string;
  skills: string[];
  status: string;
  created_at?: string;
}

export interface RecruiterEngagement {
  id?: string;
  company: string;
  recruiter_name: string;
  priority: string;
  last_contact_date: string;
  status: string;
  created_at?: string;
}

// API route callers (client-side safe)
export async function getJobApplications() {
  const response = await fetch('/api/supabase/job-applications');
  if (!response.ok) {
    throw new Error('Failed to fetch job applications');
  }
  return response.json();
}

export async function getRecruiterEngagements() {
  const response = await fetch('/api/supabase/recruiter-engagements');
  if (!response.ok) {
    throw new Error('Failed to fetch recruiter engagements');
  }
  return response.json();
}

export async function createJobApplication(application: Omit<JobApplication, 'id' | 'created_at'>) {
  const response = await fetch('/api/supabase/job-applications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(application),
  });

  if (!response.ok) {
    throw new Error('Failed to create job application');
  }
  return response.json();
}

export async function createRecruiterEngagement(engagement: Omit<RecruiterEngagement, 'id' | 'created_at'>) {
  const response = await fetch('/api/supabase/recruiter-engagements', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(engagement),
  });

  if (!response.ok) {
    throw new Error('Failed to create recruiter engagement');
  }
  return response.json();
}

export async function updateWorkflowStatus(id: string, status: string, type: 'job-applications' | 'recruiter-engagements') {
  const response = await fetch(`/api/supabase/${type}/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error('Failed to update workflow status');
  }
  return response.json();
}
