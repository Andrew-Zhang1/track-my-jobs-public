# Track My Jobs

A comprehensive job application tracking dashboard for managing job applications and recruiter engagements. Built with React, TypeScript, and Supabase.

## 🚀 Live Demo

Visit the live application: 
https://trackmyjobapps.netlify.app/auth

## ✨ Features

### Dashboard
- Overview of job applications by status (not applied, applied, interviewing, rejected)
- Recruiter engagement tracking with last contact dates
- Priority-based organization (high/medium)
- Expiry date monitoring for job applications

### Kanban Board
- Visual workflow management for job applications and recruiter engagements
- Drag-and-drop status updates
- Filtering by company, status, workflow type, and priority
- Interactive ticket management

### Tabular View
- Complete CRUD operations for all workflow data
- Sortable and filterable data tables
- Bulk operations and data management

### Smart Form Creation
- AI-powered automatic form filling from job URLs
- Google Gemini integration for intelligent data extraction
- Manual form creation for both job applications and recruiter engagements

### Authentication & Security
- User authentication with Supabase Auth
- Protected routes and secure data access
- Role-based access control

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Component Library**: shadcn/ui + Radix UI
- **State Management**: React Query + React Router
- **Backend**: Supabase (PostgreSQL + Auth)
- **AI Integration**: Google Generative AI (Gemini)
- **Form Handling**: React Hook Form + Zod validation
- **Drag & Drop**: @dnd-kit

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (with Bun for package management)
- Supabase account
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Andrew-Zhang1/apply-buddy-dash.git
   cd apply-buddy-dash
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL="your_supabase_url"
   VITE_SUPABASE_ANON_KEY="your_supabase_anon_key"
   VITE_GEMINI_API_KEY="your_gemini_api_key"
   ```

4. **Database Setup**
   Run the SQL migration files in order:
   - `add_user_authentication.sql`
   - `add_status_column.sql`
   - `add_date_columns.sql`
   - `add_notes_column.sql`
   - `add_recruiter_url.sql`
   - `update_recruiter_default_status.sql`

5. **Seed Demo Data** (optional)
   ```bash
   # Run in your Supabase SQL editor
   # Execute the contents of demo_seed_data.sql
   ```

## 📊 Data Models

### Job Applications
- **Required**: URL, role name, company, location
- **Optional**: Role summary, employment type, skills required, expiry date, application date
- **Status**: Not yet applied → Applied → Interviewing → Rejected
- **Priority**: High/Medium

### Recruiter Engagements
- **Required**: Company name, recruiter name, status
- **Optional**: Date of last contact
- **Status**: Not yet engaged → Engaged → Followed up once → Followed up twice → Ignored
- **Priority**: High/Medium

## 🤖 AI Integration

The application uses Google Gemini AI to automatically extract job details from pasted URLs:
- Parses job titles, company names, locations
- Extracts skills requirements and employment types
- Generates role summaries
- Identifies expiry dates and priorities

## 🔒 Security & Data Migration

- **Row Level Security (RLS)**: Enabled in Supabase
- **Data Migration**: Built-in migration component for seamless updates
- **User Policies**: Custom PostgreSQL policies for data access control
- **Environment Variables**: Secure API key management

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── Dashboard.tsx
│   ├── Navigation.tsx
│   └── ...
├── pages/              # Route components
│   ├── Auth.tsx
│   ├── KanbanView.tsx
│   ├── TableView.tsx
│   └── ...
├── contexts/           # React contexts
├── hooks/              # Custom hooks
├── lib/                # Utilities and services
│   ├── supabaseClient.ts
│   ├── aiService.ts
│   └── utils.ts
├── types/              # TypeScript type definitions
└── ...
```

## 📱 Responsive Design

The application is fully responsive and works seamlessly across:
- Desktop computers
- Tablets
- Mobile devices

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 🙏 Acknowledgments


- Designed with [Lovable](https://lovable.dev/)
- UI components by [shadcn/ui](https://ui.shadcn.com/)
- Drag & drop by [@dnd-kit](https://dndkit.com/)
- Icons by [Lucide React](https://lucide.dev/)

---

**Repository**: [https://github.com/Andrew-Zhang1/apply-buddy-dash](https://github.com/Andrew-Zhang1/apply-buddy-dash)

## 🏗️ Secure Architecture Overview

This application implements a secure client-server architecture designed specifically for serverless deployment on Netlify. The design prioritizes security by eliminating client-side secret exposure while maintaining full functionality.

### Security Principles
- **Zero Client-Side Secrets**: API keys and sensitive credentials never enter the browser
- **Server-Side Processing**: All external API calls happen in Netlify Functions
- **Environment Variable Security**: Credentials accessed via `process.env` in server-side code
- **HTTPS Only**: All API communications use secure protocols

### Architecture Flow
```text
┌─────────────┐    ┌──────────────┐    ┌─────────────────┐
│   Browser   │───▶│ Netlify Dev  │───▶│ Netlify         │
│   (React)   │    │ Server       │    │ Functions       │
└─────────────┘    └──────────────┘    └─────────────────┘
         │                  │                    │
         └─────────┬────────┘                    ▼
                   ▼                           ┌─────────────────┐
            ┌─────────────┐                    │ External APIs   │
            │  API Routes │                    │ - Gemini AI     │
            └─────────────┘                    │ - Supabase DB   │
                   ▲                           └─────────────────┘
                   ▼
         ┌─────────────────────────────────────┐
         │  Secure HTTP Calls                   │
         │  No bundled secrets in client        │
         └─────────────────────────────────────┘
```

### Component Structure

#### Client Layer (`src/`)
- **React Application**: UI and user interactions
- **API Service Layer** (`src/lib/aiService.ts`, `src/lib/supabaseClient.ts`)
- **Environment Variables**: Only VITE_* prefixed vars (loaded at build time)

#### Server Layer (`netlify/functions/`)
- **Function Handlers**: Secure server-side processing
- **Environment Access**: Direct `process.env` access to secrets
- **API Proxy**: Safe communication with external services

#### Configuration Layer
- **`netlify.toml`**: Deployment and routing configuration
- **`vite.config.ts`**: Client-side build configuration
- **`.env`**: Local environment variables (secure for dev only)

## 🚀 Quick Start

### Prerequisites
- Node.js 20.11.0 (matches `.nvmrc`)
- Netlify CLI (for local development)

```bash
# Install Netlify CLI globally
npm install -g netlify-cli
```

### Development

#### Option 1: Netlify CLI (Recommended - Full Features)
```bash
# Install dependencies
npm install

# Start development with Netlify Functions
npm run dev:netlify

# Or run directly
netlify dev --port 3000
```
This starts:
- React app on `http://localhost:3000`
- Netlify Functions API routes on `http://localhost:8888`

#### Option 2: Basic Vite (Limited - No API Routes)
```bash
npm run dev
```
Only runs React app, API routes will fail (for production testing).

### Production Build
```bash
npm run build
```

## 🏗️ Architecture

### Security Design
- **Client-side**: No secrets - makes HTTP requests to API routes
- **Server-side**: Netlify Functions use environment variables safely
- **Production**: Secrets never exposed in browser bundles

### API Routes
- `POST /api/gemini/extract-job-details` - AI job info extraction
- `GET /api/supabase/job-applications` - Fetch job applications
- `POST /api/supabase/job-applications` - Create job application
- `PATCH /api/supabase/job-applications/{id}` - Update job status
- `GET /api/supabase/recruiter-engagements` - Fetch recruiter engagements
- `POST /api/supabase/recruiter-engagements` - Create engagement
- `PATCH /api/supabase/recruiter-engagements/{id}` - Update engagement status

See `api-spec.yml` for complete OpenAPI specification.

## 🔑 Environment Variables

### Secure Environment Variable Architecture

This project implements secure environment variable management with zero client-side secret exposure.

#### Local Development with Netlify CLI (`netlify dev`)

**Client-side (React App)**: Reads from `.env` file at build time
- Uses `VITE_*` prefixed variables only
- Gets bundled into JavaScript (safe public vars)

**Server-side (Netlify Functions)**: Reads environment variables at runtime
- Uses plain `process.env.*` access (no VITE_ prefix needed)
- Also reads from your local `.env` file
- Secrets never bundled in client JavaScript

#### Required Variables

**Local Development (.env file - gitignored)**
```bash
# Client-side (bundled vars - safe)
VITE_SUPABASE_URL=https://your_project.supabase.co
VITE_SUPABASE_ANON_KEY=your_public_anonym_key

# Server-side (function only - never bundled)
VITE_GEMINI_API_KEY=your_gemini_api_key
```

**Production (Netlify Dashboard Environment Variables)**
- Same variable names but set in Netlify dashboard
- Functions access them securely at runtime
- Client builds get public vars from Netlify env vars

## 🚦 Development Workflow

1. **Local Testing**: Use `npm run dev:netlify` for full feature development
2. **API Testing**: Functions available at `http://localhost:8888/.netlify/functions/*`
3. **Production**: Deploy to Netlify - functions auto-deploy
4. **Debugging**: Use browser dev tools + Netlify function logs

## 📄 Available Scripts

```bash
npm run dev           # Basic Vite dev server (no functions)
npm run dev:netlify   # Full development with Netlify CLI
npm run build         # Production build
npm run preview       # Preview production build
npm run lint          # Run ESLint
```
