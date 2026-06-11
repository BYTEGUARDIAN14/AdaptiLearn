# AdaptiLearn — AI-Native Adaptive Learning Platform

An AI-powered adaptive learning platform that personalizes the learning experience through intelligent quiz evaluation, chapter locking/unlocking, and AI coaching feedback.

## Tech Stack

| Layer      | Technology                              |
|------------|----------------------------------------|
| Frontend   | Next.js 15 (App Router), React 19, TailwindCSS 3 |
| Backend    | FastAPI, SQLAlchemy 2.x (async), Pydantic v2 |
| Database   | Supabase (PostgreSQL)                   |
| AI Engine  | Google Gemini 1.5 Flash                 |

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Next.js 15  │────▶│   FastAPI     │────▶│   Supabase   │
│  (Port 3000) │◀────│  (Port 8000)  │◀────│  PostgreSQL  │
└─────────────┘     └──────┬───────┘     └──────────────┘
                           │
                    ┌──────▼───────┐
                    │  Gemini AI   │
                    │  1.5 Flash   │
                    └──────────────┘
```

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Supabase account (free tier)
- Google AI Studio API key (free)

### 1. Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the seed file:
   ```
   Copy contents of supabase/seed.sql and execute
   ```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

**Set up environment variables:**

On Windows (CMD/PowerShell):
```cmd
copy .env.example .env
```

On macOS/Linux:
```bash
cp .env.example .env
```

**Start the server:**

```bash
# Edit .env with your Supabase and Gemini credentials
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:3000**

### Environment Variables Checklist

| Variable              | Where to Get                          |
|-----------------------|---------------------------------------|
| `DATABASE_URL`        | Supabase → Settings → Database → URI |
| `GEMINI_API_KEY`      | Google AI Studio → API Keys          |
| `SUPABASE_URL`        | Supabase → Settings → API            |
| `SUPABASE_ANON_KEY`   | Supabase → Settings → API            |

> **Note:** The `DATABASE_URL` must use the `postgresql+asyncpg://` prefix for async support.

## Features

- **Adaptive Learning Path** — Chapters unlock progressively as students demonstrate mastery
- **AI Coach** — Gemini-powered evaluation provides personalized strengths/gaps analysis
- **Remedial Flow** — Failed quizzes trigger targeted review of weak topics
- **Real-time Progress** — Visual progress tracking across all chapters
- **Mobile Responsive** — Collapsible sidebar on smaller screens

## Learning Flow

```
LESSON → QUIZ → SCORECARD
                    ├── PASS (≥80%) → Unlock Next Chapter → LESSON
                    └── FAIL (<80%) → REMEDIAL → QUIZ (retry)
```

## Demo User

For hackathon demo purposes, the app uses a hardcoded user ID: `demo-user-001`. No authentication UI is required.

## Project Structure

```
adaptilearn/
├── frontend/          # Next.js 15 App Router
│   ├── app/           # Pages and layouts
│   ├── components/    # UI components (LeftPanel, RightPanel, etc.)
│   ├── hooks/         # Custom React hooks
│   └── lib/           # API client, types, Supabase client
├── backend/           # FastAPI
│   ├── routers/       # API endpoint handlers
│   ├── services/      # Business logic (AI, quiz, progress)
│   └── models.py      # SQLAlchemy ORM models
└── supabase/          # Database schema and seed data
```
