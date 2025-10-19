import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export interface JobDetails {
  roleName: string;
  company: string;
  location: string;
  employmentType: string;
  roleSummary: string;
  skills: string[];
  jobListingDate: string;
  applicationExpiryDate: string;
}

// API route caller (client-side safe)
export async function extractJobDetails(url: string): Promise<JobDetails> {
  const response = await fetch('/api/gemini/extract-job-details', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to extract job details');
  }

  return response.json();
}

// Legacy direct API call (for development only)
export async function extractJobDetailsDirect(url: string): Promise<JobDetails> {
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
