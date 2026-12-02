# Hireer

Hireer is an AI-assisted recruitment analytics prototype built with FastAPI, React, Python, scikit-learn, and SQLite. It creates job records, parses PDF, DOCX, and TXT resumes, detects skills, calculates explainable match scores, and can optionally generate candidate insights through an OpenAI-compatible chat-completions endpoint.

The matching score is advisory only. It is not a measure of job success and must not be used for automatic hiring or rejection.

## Features

- Create and manage job descriptions
- Upload and analyse PDF, DOCX, and TXT resumes
- Extract candidate contact details and recognise technical skills
- Rank candidates using textual similarity and required-skill overlap
- Inspect matched and missing skills
- Generate evidence-based summaries and interview questions with an optional LLM
- Store jobs and candidates in local SQLite data
- React dashboard with overview, jobs, analytics, uploads, and candidate details

## First-time setup

Run all setup commands from the project root.

### 1. Create a Python environment

Windows PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Install Python dependencies

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### 3. Configure environment variables

Windows:

```powershell
Copy-Item .env.example .env
```

The default `.env.example` configures SQLite and a local Llama-compatible endpoint:

```dotenv
LLM_API_KEY=
LLM_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama3.1
DATABASE_URL=sqlite:///./hireer.db
```

The LLM variables are optional. The application also works without an LLM. Do not commit `.env`.

### 4. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

## Run the application

Start the backend and frontend in separate terminals.

### Terminal 1: Start FastAPI

Activate the Python environment, then run:

```powershell
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 2: Start React

```powershell
cd frontend
npm run dev
```

Open http://localhost:5173.

