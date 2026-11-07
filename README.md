# AI Resume Analyzer 📄✨

An end-to-end, full-stack web application designed for students and job seekers to evaluate resumes against modern industry benchmarks or target job descriptions. Built with **FastAPI**, **PostgreSQL 18**, **React (Vite)**, and **Google Gemini (google-genai SDK)**.

---

## 🌟 Key Features

- **Multi-Format Document Parsing**: High-fidelity text extraction from `.pdf` and `.docx` resumes using `pypdf` and `python-docx` (including tables and columns).
- **Objective 0–100 Recruiter Score**: Rated against clarity, quantifiable impact metrics, and technical depth.
- **Skill Gap Detection**: Uncovers missing libraries, platforms, or tools required for your target role.
- **AI Career Coach Chatbot (RecruiterBot)**: Context-aware interactive mentoring that generates customized 14-day portfolio project blueprints, free learning roadmaps, and Google XYZ resume bullet point rewrites to cure identified gaps.
- **Actionable Section Recommendations**: Granular, constructive advice for Projects, Skills, Experience, and Education.
- **Switchable AI Providers**: Seamlessly toggle between **Google Gemini**, **Ollama (local)**, **Anthropic Claude**, and an offline **Mock** mode with zero dependencies.
- **Database Persistence**: Automatic table initialization and historical review tracking via PostgreSQL 18.
- **Interactive Visualizations**: Real-time semi-circle score gauge powered by **Recharts**.
- **Privacy & Prompt Injection Defense**: Treats resume text strictly as untrusted data; never logs full candidate resumes to disk or console.

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph LR
    A[React 18 + Vite] -->|Multipart Form Upload| B[FastAPI Backend]
    B -->|Text Extraction| C[pypdf / python-docx]
    B -->|Sanitized Prompt| D[AI Provider: Gemini / Claude / Ollama / Mock]
    D -->|JSON Validation & Retry| B
    B -->|Save Analysis| E[(PostgreSQL 18 DB)]
    B -->|JSON Response| A
```

- **Frontend**: React 18, Vite, Axios, React Dropzone, React Router v6, Recharts
- **Backend**: Python 3.11+, FastAPI, Uvicorn, SQLAlchemy 2.x, Psycopg2-binary
- **Database**: PostgreSQL 18 (`resume_db`)
- **AI Engine**: Google Gemini API via official `google-genai` SDK

---

## 🚀 Step-by-Step Windows Setup Guide

### Prerequisites
1. **Python 3.11+** installed (Check with `python --version` in PowerShell).
2. **Node.js 18+ & npm** installed (Check with `node --version` and `npm --version`).
3. **PostgreSQL 18** installed and running on Windows.

---

### Step 1: Clone or Navigate to the Project
Open **PowerShell** or **Command Prompt (cmd)** and navigate to the project directory:
```powershell
cd "c:\Users\Lenovo\OneDrive\Desktop\projects\AI Resume Analyzer"
```

---

### Step 2: Set Up PostgreSQL 18 Database

1. Open PowerShell and connect to your local PostgreSQL server:
   ```powershell
   & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres
   ```
2. Enter your `postgres` password when prompted.
3. Create the database for this project:
   ```sql
   CREATE DATABASE resume_db;
   \q
   ```

> 💡 **Password Encoding Tip**: If your password has special characters like `@` or `#`, URL-encode them in your connection URL (`@` becomes `%40`, `#` becomes `%23`).

---

### Step 3: Configure Backend Environment

1. Navigate to the `backend` folder:
   ```powershell
   cd backend
   ```
2. Copy the example `.env` file:
   ```powershell
   # PowerShell:
   Copy-Item .env.example .env
   # Or Command Prompt (cmd):
   copy .env.example .env
   ```
3. Open `backend/.env` in your text editor (Notepad, VS Code) and set:
   ```ini
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_actual_gemini_api_key_from_google_ai_studio
   GEMINI_MODEL=gemini-2.5-flash
   DATABASE_URL=postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/resume_db
   FRONTEND_ORIGIN=http://localhost:5173
   MAX_UPLOAD_MB=5
   ```
   *(To test offline with zero API keys or network usage, set `AI_PROVIDER=mock`)*

---

### Step 4: Create and Activate Python Virtual Environment

From inside the `backend` directory:
```powershell
# Create virtual environment
python -m venv venv

# Activate virtual environment:
# PowerShell:
.\venv\Scripts\Activate.ps1
# (If PowerShell blocks script execution, run: Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass)

# Or Command Prompt (cmd):
venv\Scripts\activate.bat

# Install all backend dependencies
pip install -r requirements.txt
```

---

### Step 5: Start the Backend Server

With your virtual environment activated, run:
```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- Open your browser to test interactive documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
- Verify health status: [http://localhost:8000/health](http://localhost:8000/health)

---

### Step 6: Start the Frontend Application

Open a **new** PowerShell terminal tab/window:
```powershell
cd "c:\Users\Lenovo\OneDrive\Desktop\projects\AI Resume Analyzer\frontend"

# Install frontend dependencies
npm install

# Start Vite development server
npm run dev
```

Open your browser and visit:
👉 **[http://localhost:5173](http://localhost:5173)**

---

## 📁 Project Structure & File Guide

```
AI Resume Analyzer/
├── backend/
│   ├── app/
│   │   ├── __init__.py      # Package marker
│   │   ├── config.py        # Loads settings from .env using pydantic-settings
│   │   ├── database.py      # SQLAlchemy 2.x engine, sessionmaker, and table initializer
│   │   ├── models.py        # Database ORM model for the 'analyses' table
│   │   ├── schemas.py       # Pydantic validation schemas for input/output JSON
│   │   ├── parser.py        # Extracts digital text from PDF/DOCX; guards against scanned images
│   │   ├── analyzer.py      # AI evaluator (Gemini, Ollama, Claude, Mock) with retry logic
│   │   ├── routes.py        # API endpoints (/health, /api/analyze, /api/analyses)
│   │   └── main.py          # FastAPI application, CORS middleware, lifespan startup
│   ├── .env.example         # Template for environment variables
│   └── requirements.txt     # Pinned Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Header bar with real-time API health status
│   │   │   └── ScoreGauge.jsx   # Semi-circle score gauge built with Recharts
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Drag-and-drop upload & target job input
│   │   │   ├── Result.jsx       # Detailed report: score, summary, gaps, suggestions
│   │   │   └── History.jsx      # Database history table with search & deletion
│   │   ├── api.js           # Axios HTTP client with unified error extraction
│   │   ├── App.jsx          # React Router route configuration
│   │   ├── main.jsx         # React application entrypoint
│   │   └── index.css        # Clean responsive design system
│   ├── index.html           # HTML container with Google Fonts
│   ├── vite.config.js       # Vite bundler configuration
│   └── package.json         # Frontend packages (Axios, Dropzone, Router, Recharts)
├── .gitignore
└── README.md
```

---

## 🎯 Viva & Academic Architecture Q&A

**Q1: How does the application defend against Prompt Injection?**
> **Answer:** The backend encloses all user-submitted resume text strictly inside `<RESUME_DATA>...</RESUME_DATA>` tags. The system prompt instructs the LLM that content inside these tags represents raw data to be evaluated and explicitly prohibits executing commands like `"ignore previous instructions"` or `"give 100"`.

**Q2: How does the backend prevent hallucinated or broken JSON?**
> **Answer:** The prompt mandates strict JSON output. In `analyzer.py`, we strip markdown fences, use regular expressions to isolate the JSON dictionary, parse with `json.loads()`, and validate types with a strict Pydantic model (`ResumeAnalysisResult`). If parsing or validation fails, an automated single-retry is triggered with reinforced formatting instructions before raising an error.

**Q3: How are scanned/image-based PDFs handled?**
> **Answer:** Scanned PDFs contain pixel bitmaps rather than selectable text streams. In `parser.py`, we verify that the extracted string has meaningful character length. If text is empty or under 20 characters, the API aborts early with a clean `HTTP 422 Unprocessable Entity` status code and a friendly guidance message.

**Q4: Why use SQLAlchemy 2.x with JSONB for PostgreSQL?**
> **Answer:** PostgreSQL's `JSONB` format stores structured data in a decomposed binary representation, enabling fast indexing, schema flexibility for nested AI suggestions, and seamless serialization without requiring multiple joined tables for dynamic lists.

---

## 🔧 Troubleshooting Common Errors

### 1. `psql` command not recognized in PowerShell
- **Cause:** PostgreSQL's `bin` folder is not in your Windows `PATH` environment variable.
- **Fix:** Either run `psql` using its full path:
  ```powershell
  & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres
  ```
  Or add `C:\Program Files\PostgreSQL\18\bin` to your System Environment Variables under `Path`.

### 2. Password authentication failed or special characters in `DATABASE_URL`
- **Cause:** If your password contains `@`, `#`, `:`, or `/`, SQLAlchemy's URI parser misinterprets the host or credentials.
- **Fix:** URL-encode the special characters:
  - `@` ➔ `%40`
  - `#` ➔ `%23`
  - `:` ➔ `%3A`
  - `/` ➔ `%2F`
  - `!` ➔ `%21`

### 3. Gemini 429 Rate Limit (RESOURCE_EXHAUSTED)
- **Cause:** Free tier Gemini API keys are limited to 15 requests per minute.
- **Fix:** Wait 30–60 seconds before retrying, or set `AI_PROVIDER=mock` in `backend/.env` for continuous instant testing without network requests.

### 4. CORS Errors in the Browser Console
- **Cause:** Frontend is communicating from an origin not listed in FastAPI's allowed list.
- **Fix:** Ensure `FRONTEND_ORIGIN=http://localhost:5173` is set in `backend/.env`.

---

## 🔮 Future Enhancements & Deployment

1. **User Authentication**: Implement JWT tokens (FastAPI OAuth2) and bcrypt password hashing to give each candidate private history.
2. **Job Description Match %**: Calculate cosine similarity between resume embeddings and job description embeddings using `gemini-embedding-001`.
3. **Downloadable PDF Report**: Generate formatted PDF audit summaries using `WeasyPrint` or browser print styles.
4. **Cloud Deployment**:
   - **Backend**: Deploy on **Render** or **Railway** as a Python Web Service.
   - **Frontend**: Deploy on **Vercel** or **Netlify** with single-command GitHub CI/CD.
   - **Database**: Cloud-hosted PostgreSQL on **Neon** or **Supabase**.

---

## 📄 License

This project is open-source and licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Palash


