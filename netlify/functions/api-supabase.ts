import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and Anon Key must be defined in environment variables");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function getJobApplications() {
  const { data, error } = await supabase
    .from('job_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

async function getRecruiterEngagements() {
  const { data, error } = await supabase
    .from('recruiter_engagements')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

async function insertJobApplication(application: any) {
  const { data, error } = await supabase
    .from('job_applications')
    .insert([application])
    .select();

  if (error) throw error;
  return data;
}

async function insertRecruiterEngagement(engagement: any) {
  const { data, error } = await supabase
    .from('recruiter_engagements')
    .insert([engagement])
    .select();

  if (error) throw error;
  return data;
}

async function updateWorkflowStatus(id: string, status: string, table: string) {
  const { data, error } = await supabase
    .from(table)
    .update({ status })
    .eq('id', id)
    .select();

  if (error) throw error;
  return data;
}

export const handler: Handler = async (event) => {
  console.log('Supabase function called with method:', event.httpMethod, 'path:', event.path);

  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    console.log('Handling OPTIONS request');
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    const pathSegments = event.path!.split('/').filter(Boolean);
    const [, , operation, id] = pathSegments; // /api/supabase/operation/id

    console.log('Path segments:', pathSegments);
    console.log('Operation:', operation, 'ID:', id);

    switch (operation) {
      case 'job-applications':
        if (event.httpMethod === 'GET') {
          console.log('Getting job applications');
          const data = await getJobApplications();
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify(data)
          };
        } else if (event.httpMethod === 'POST') {
          const body = JSON.parse(event.body || '{}');
          console.log('Creating job application:', body);
          const data = await insertJobApplication(body);
          return {
            statusCode: 201,
            headers,
            body: JSON.stringify(data)
          };
        }
        break;

      case 'recruiter-engagements':
        if (event.httpMethod === 'GET') {
          console.log('Getting recruiter engagements');
          const data = await getRecruiterEngagements();
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify(data)
          };
        } else if (event.httpMethod === 'POST') {
          const body = JSON.parse(event.body || '{}');
          console.log('Creating recruiter engagement:', body);
          const data = await insertRecruiterEngagement(body);
          return {
            statusCode: 201,
            headers,
            body: JSON.stringify(data)
          };
        }
        break;

      default:
        if (id && (event.httpMethod === 'PATCH' || event.httpMethod === 'PUT')) {
          const body = JSON.parse(event.body || '{}');
          const table = operation === 'job-applications' ? 'job_applications' : 'recruiter_engagements';
          console.log('Updating', table, 'ID:', id, 'with status:', body.status);
          const data = await updateWorkflowStatus(id, body.status, table);
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify(data)
          };
        }
    }

    console.log('Operation not found:', operation);
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Not found' })
    };

  } catch (error) {
    console.error('API Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: (error as Error).message || 'Internal server error' })
    };
  }
};
