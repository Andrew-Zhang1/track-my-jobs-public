import { Handler } from '@netlify/functions';
import { GoogleGenerativeAI } from '@google/generative-ai';

const geminiApiKey = process.env.VITE_GEMINI_API_KEY;

if (!geminiApiKey) {
  throw new Error("Gemini API Key must be defined in environment variables");
}

const genAI = new GoogleGenerativeAI(geminiApiKey);

interface JobDetails {
  roleName: string;
  company: string;
  location: string;
  employmentType: string;
  roleSummary: string;
  skills: string[];
  jobListingDate: string;
  applicationExpiryDate: string;
}

async function extractJobDetails(url: string): Promise<JobDetails> {
  const prompt = `Extract job details from the following URL: ${url}

Please analyze the job posting URL and extract the following information in JSON format:
- roleName: The job title/position name
- company: The company name
- location: The job location (city, state/country)
- employmentType: Type of employment (full-time, part-time, contract, etc.)
- roleSummary: A brief 1-2 sentence summary of the role
- skills: Array of required skills/technologies
- jobListingDate: The date the job was posted (in YYYY-MM-DD format). The year is always 2025.
- applicationExpiryDate: The date applications expire (in YYYY-MM-DD format) The year is always 2025.

If any information is not available from the URL, use reasonable defaults or omit from the response.

Response must be valid JSON only. Do not include any text before or after the JSON.`;

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new Error('No response from Gemini');
    }

    // Clean the response to ensure it's valid JSON
    const cleanResponse = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsedData = JSON.parse(cleanResponse);

    return {
      roleName: parsedData.roleName || '',
      company: parsedData.company || '',
      location: parsedData.location || '',
      employmentType: parsedData.employmentType || '',
      roleSummary: parsedData.roleSummary || '',
      skills: parsedData.skills || [],
      jobListingDate: parsedData.jobListingDate || '',
      applicationExpiryDate: parsedData.applicationExpiryDate || ''
    };
  } catch (error) {
    console.error('Error extracting job details:', error);
    throw new Error('Failed to extract job details. Please try again.');
  }
}

export const handler: Handler = async (event) => {
  console.log('Handler called with method:', event.httpMethod, 'path:', event.path);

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
    if (event.httpMethod === 'GET') {
      console.log('Handling GET request - returning test response');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Function is working', apiKeyLoaded: !!process.env.VITE_GEMINI_API_KEY })
      };
    }

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const { url } = body;

      console.log('POST body received:', { url: url || 'undefined', bodyLength: event.body?.length });

      if (!url) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'URL is required' })
        };
      }

      console.log('Calling extractJobDetails with URL:', url);
      const data = await extractJobDetails(url);
      console.log('extractJobDetails completed successfully');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(data)
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };

  } catch (error) {
    console.error('Gemini API Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: (error as Error).message || 'Internal server error' })
    };
  }
};
