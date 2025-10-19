import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and Anon Key must be defined in environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// API route handlers for common operations
export async function getJobApplications() {
  const { data, error } = await supabase
    .from('job_applications')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getRecruiterEngagements() {
  const { data, error } = await supabase
    .from('recruiter_engagements')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function insertJobApplication(application: any) {
  const { data, error } = await supabase
    .from('job_applications')
    .insert([application])
    .select()

  if (error) throw error
  return data
}

export async function insertRecruiterEngagement(engagement: any) {
  const { data, error } = await supabase
    .from('recruiter_engagements')
    .insert([engagement])
    .select()

  if (error) throw error
  return data
}

export async function updateWorkflowStatus(id: string, status: string, table: string) {
  const { data, error } = await supabase
    .from(table)
    .update({ status })
    .eq('id', id)
    .select()

  if (error) throw error
  return data
}
