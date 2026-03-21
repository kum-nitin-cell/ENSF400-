# AI Mock Interview App — Implementation Roadmap

**Tech Stack:** Vite + React 19, Supabase (auth + Postgres), Google Gemini API (`@google/generative-ai`), PDF.js (`pdfjs-dist`)

**Project Root:** All app code lives inside the `/app` directory.

**Git Rule:** Every sub-branch below = 1 Pull Request. Never merge directly to `main`.

---

## Project Structure Overview

```
app/
├── public/
├── src/
│   ├── main.jsx                    # App entry point
│   ├── App.jsx                     # Router + AuthProvider + all routes
│   ├── App.css                     # Global styles
│   ├── index.css                   # Base CSS reset/variables
│   ├── lib/
│   │   ├── supabase.js             # Supabase client init
│   │   └── gemini.js               # Gemini AI client + model selection + helpers
│   ├── contexts/
│   │   └── AuthContext.jsx          # Auth state, signUp/signIn/signOut/resetPassword
│   ├── components/
│   │   ├── Layout.jsx              # Sidebar + main content wrapper
│   │   ├── Sidebar.jsx             # Left navigation (Dashboard, New Interview, etc.)
│   │   ├── Navbar.jsx              # Top nav (alternate, used in Layout)
│   │   └── ProtectedRoute.jsx      # Redirects unauthenticated users to /auth
│   └── pages/
│       ├── AuthPage.jsx            # Login / Sign Up / Forgot Password (tabbed)
│       ├── DashboardPage.jsx       # Landing page: stats, quick actions, recent sessions
│       ├── ProfilePage.jsx         # Resume upload (PDF parsing) + Job Description textarea
│       ├── InterviewSetupPage.jsx  # Configure new session (type, difficulty, questions, follow-ups)
│       ├── InterviewSessionPage.jsx# Live interview: AI questions, answer input, real-time feedback
│       ├── SessionSummaryPage.jsx  # Post-interview: overall score, strengths, improvements, transcript
│       ├── HistoryPage.jsx         # Table of all past sessions with delete/resume/summary links
│       ├── QuestionBankPage.jsx    # Curated practice questions with search/filter
│       └── SettingsPage.jsx        # AI model picker + account display name
├── supabase/
│   └── schema.sql                  # Full database schema (profiles, interview_sessions, session_questions, RLS)
├── package.json
├── vite.config.js
└── .env                            # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_GEMINI_API_KEY
```

---

## Database Schema (Supabase)

Three tables, all with Row Level Security enabled:

**`profiles`** — one row per user, auto-created on signup via trigger
- `id` (uuid, PK, FK → auth.users), `email`, `full_name`, `resume_text`, `resume_filename`, `job_description`, `created_at`, `updated_at`

**`interview_sessions`** — one row per interview attempt
- `id` (uuid, PK), `user_id` (FK → profiles), `interview_type`, `difficulty`, `num_questions`, `follow_up_enabled`, `industry`, `role_title`, `status` (active/paused/completed), `overall_score`, `strengths` (jsonb), `improvements` (jsonb), `started_at`, `completed_at`, `created_at`

**`session_questions`** — one row per question in a session
- `id` (uuid, PK), `session_id` (FK → interview_sessions), `question_number`, `question_text`, `user_answer`, `score`, `feedback_strengths` (jsonb), `feedback_improvements` (jsonb), `feedback_ideal`, `asked_at`, `answered_at`

RLS policies ensure every SELECT/INSERT/UPDATE/DELETE is scoped to `auth.uid() = user_id` (or through a join for `session_questions`).

The full SQL is in `app/supabase/schema.sql`.

---

## F-01: User Management & Security

**Main Branch Path:** `feature/user-management/`

```
feature/user-management/
├── auth-base
│   ├── Supabase client init (lib/supabase.js)
│   └── AuthContext with session management (contexts/AuthContext.jsx)
│
├── auth-ui
│   ├── Tabbed Login / Sign Up form (pages/AuthPage.jsx)
│   ├── Forgot password flow (inline in AuthPage)
│   └── Form validation (email, password match, terms checkbox)
│
├── route-security
│   ├── ProtectedRoute component (components/ProtectedRoute.jsx)
│   └── Route definitions in App.jsx (public /auth, protected everything else)
│
└── db-rls
    ├── profiles table + auto-create trigger
    ├── RLS policies on all tables
    └── All SQL in supabase/schema.sql
```

### Branch 1: `feature/user-management/auth-base`

**What to build:**

- **`app/src/lib/supabase.js`** — Create a Supabase client using `createClient()` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from environment variables. Export it as `supabase`.
- **`app/src/contexts/AuthContext.jsx`** — React context that:
  - Holds `user`, `session`, and `loading` state
  - On mount: calls `supabase.auth.getSession()` to restore any existing session
  - Subscribes to `supabase.auth.onAuthStateChange()` so state updates on login/logout
  - Exposes `signUp()`, `signIn()`, `signOut()`, `resetPassword()` — all thin wrappers around the Supabase auth methods
  - Exports `useAuth()` hook for consuming components
- **`app/src/App.jsx`** — Wrap the entire app in `<AuthProvider>` so all pages can access auth state

**Covers:** FR-01-01, FR-01-03, FR-01-05 (Supabase handles hashing), FR-01-08 (session management)

---

### Branch 2: `feature/user-management/auth-ui` *(depends on auth-base)*

**What to build:**

- **`app/src/pages/AuthPage.jsx`** — Single page with a tabbed card containing:
  - **Login mode:** email input, password input (masked, min 6 chars), "Remember me" checkbox, "Forgot password?" link, "Log In" button
  - **Sign Up mode:** full name input, email input, password input, confirm password input, terms checkbox (required), "Sign Up" button, success message about verification email
  - **Forgot password mode:** email input, "Send Reset Link" button, confirmation message ("If an account exists, you'll receive an email"), back-to-login link
  - Validation: password mismatch check, inline error banner for auth failures, disabled button while loading
  - If user is already logged in, auto-redirect to `/dashboard`

**Covers:** FR-01-01, FR-01-02, FR-01-03, FR-01-04

---

### Branch 3: `feature/user-management/route-security` *(depends on auth-base)*

**What to build:**

- **`app/src/components/ProtectedRoute.jsx`** — Checks `useAuth()` for a `user`. If none, redirects to `/auth` (preserving the intended destination in location state). Otherwise renders `children`.
- **`app/src/App.jsx`** — Define all routes:
  - Public: `/auth`
  - Protected (each wrapped in `<ProtectedRoute><Layout>...</Layout></ProtectedRoute>`): `/dashboard`, `/setup`, `/session/:id`, `/summary/:id`, `/profile`, `/practice`, `/history`, `/settings`
  - Default `/` redirects to `/dashboard`

**Covers:** FR-01-07, FR-01-08

---

### Branch 4: `feature/user-management/db-rls`

**What to build:**

- **`app/supabase/schema.sql`** — SQL file containing:
  - `profiles` table creation with FK to `auth.users`
  - `handle_new_user()` trigger function that auto-inserts a profile row on signup
  - RLS enabled on `profiles`, `interview_sessions`, `session_questions`
  - RLS policies: each table scoped to `auth.uid() = user_id` (session_questions uses a subquery join through interview_sessions)

**Covers:** FR-01-06

---

## F-02: Profile & Document Management

**Main Branch Path:** `feature/profile-docs/`

```
feature/profile-docs/
├── upload-ui
│   ├── Resume section: PDF upload button + manual paste textarea
│   ├── Job Description section: paste textarea
│   └── Status display (filename shown when uploaded)
│
├── parsing-engine
│   ├── PDF.js integration (pdfjs-dist)
│   ├── ArrayBuffer → page-by-page text extraction
│   └── Extracted text populates the resume textarea
│
└── crud-logic
    ├── Load profile data on mount (supabase select from profiles)
    ├── Save all changes via upsert to profiles table
    └── Resume text + filename + job description stored on profiles row
```

### Branch 1: `feature/profile-docs/upload-ui`

**What to build:**

- **`app/src/pages/ProfilePage.jsx`** — Page with two-column layout:
  - **Resume section (left card):** "Upload PDF Resume" button (hidden file input, accepts `.pdf`), displays current filename if one exists, large textarea for manual paste (clears filename when used)
  - **Job Description section (right card):** large textarea for pasting JD text, description explaining this is optional but helps AI
  - "Save All Changes" button at the bottom
  - Success/error message banner with auto-dismiss

**Covers:** FR-02-01, FR-02-02, FR-02-03

---

### Branch 2: `feature/profile-docs/parsing-engine` *(depends on upload-ui)*

**What to build:**

- **Inside `app/src/pages/ProfilePage.jsx`** — File upload handler that:
  - Validates the file is a PDF (`file.type !== 'application/pdf'`)
  - Reads the file as `ArrayBuffer`
  - Uses `pdfjs-dist` to load the document (`pdfjsLib.getDocument(arrayBuffer).promise`)
  - Loops through each page: `page.getTextContent()` → concatenates all `item.str` values
  - Sets the extracted text into the resume textarea and stores the filename
  - Shows error message if parsing fails, suggesting manual paste
  - **Worker setup:** imports the PDF.js worker via `pdfjs-dist/build/pdf.worker.mjs?url` and sets `GlobalWorkerOptions.workerSrc`

**Covers:** FR-02-04

---

### Branch 3: `feature/profile-docs/crud-logic` *(depends on upload-ui)*

**What to build:**

- **Inside `app/src/pages/ProfilePage.jsx`** — Data layer:
  - `loadProfile()`: on mount, fetches the user's row from `profiles` table, populates `resumeText`, `resumeFilename`, `jobDescription` state
  - `saveProfile()`: upserts to `profiles` with `id`, `email`, `full_name`, `resume_text`, `resume_filename`, `job_description`, `updated_at`
  - All document data is stored directly on the `profiles` row (no separate tables for resumes/JDs)

**Covers:** FR-02-03

---

## F-03: Interview Session Management

**Main Branch Path:** `feature/interview-mgmt/`

```
feature/interview-mgmt/
├── session-setup
│   ├── New Interview config page (pages/InterviewSetupPage.jsx)
│   ├── Industry + role title text inputs
│   ├── Interview type radio (behavioral/technical/mixed)
│   ├── Difficulty dropdown (easy/medium/hard)
│   ├── Question count slider (1–10)
│   ├── Follow-up toggle checkbox
│   └── Warning if no resume/JD uploaded
│
├── session-logic
│   ├── Insert new row into interview_sessions on start
│   ├── Navigate to /session/:id
│   ├── Session completion: calculate overall_score, update status
│   └── Timestamp tracking (started_at, completed_at, asked_at, answered_at)
│
└── session-ui
    ├── Two-column interview layout
    ├── Left: question card + answer textarea + submit/exit controls
    ├── Right: feedback panel (score, strengths, improvements)
    ├── Progress display (Question X of Y)
    └── Resume from where user left off (unanswered question detection)
```

### Branch 1: `feature/interview-mgmt/session-setup`

**What to build:**

- **`app/src/pages/InterviewSetupPage.jsx`** — Form page (max-width 600px centered) with two cards:
  - **Context & Role card:**
    - Industry text input (optional, e.g. "Software Engineering, Finance...")
    - Target Role / Job Title text input
    - Warning banner if profile has no resume_text and no job_description
  - **Interview Settings card:**
    - Interview type: `<select>` with Behavioral / Technical / Mixed
    - Difficulty: `<select>` with Easy / Medium / Hard
    - Number of questions: range slider (min 1, max 10, default 5) with label showing current value
    - "Enable AI Follow-up Questions" checkbox (default on)
  - "Start Interview" button — validates that user has either a resume or a role title specified
  - On submit: inserts a row into `interview_sessions`, then navigates to `/session/:id`

**Covers:** FR-03-01, FR-03-02, FR-04-05

---

### Branch 2: `feature/interview-mgmt/session-logic` *(depends on session-setup)*

**What to build:**

- **Session creation** (in InterviewSetupPage): insert into `interview_sessions` with `user_id`, `interview_type`, `difficulty`, `num_questions`, `follow_up_enabled`, `industry`, `role_title`, `status: 'active'`
- **Session loading** (in InterviewSessionPage): on mount, fetch the session row + profile (resume/JD) + all existing `session_questions` for this session, ordered by `question_number`
- **Resume detection:** find the first unanswered question to resume from, or if all answered and count < num_questions, set index to generate next
- **Session completion** (`completeInterview` function): calculate average score across all answered questions (score * 10 for percentage), update session with `status: 'completed'`, `overall_score`, `completed_at`, then navigate to `/summary/:id`
- **Timestamp tracking:** `asked_at` set on question insert, `answered_at` set on answer submit

**Covers:** FR-03-03, FR-03-04

---

### Branch 3: `feature/interview-mgmt/session-ui` *(depends on session-logic)*

**What to build:**

- **`app/src/pages/InterviewSessionPage.jsx`** — Full-height two-column layout:
  - **Header:** interview type title + "Question X of Y" progress text + "Exit" button (returns to dashboard)
  - **Left column (main card):**
    - Question text displayed with "Q:" prefix
    - Large textarea for user's answer (disabled after submission)
    - "Submit Answer" button (disabled if empty or already evaluating)
    - After answer is evaluated: "Next Question" button (or "Finish" on last question)
    - Loading states: "Loading AI Question..." while generating, "Evaluating..." while scoring
  - **Right column (feedback card):**
    - Before submit: "Submit your answer to see feedback."
    - After submit: score display (X/10), strengths bullet list, improvements bullet list
  - Error handling: "AI generation failed" message with retry option

**Covers:** FR-03-05

---

## F-04: Intelligent Interview Simulation

**Main Branch Path:** `feature/ai-interviewer/`

```
feature/ai-interviewer/
├── gemini-config
│   ├── Gemini SDK setup (lib/gemini.js)
│   ├── Model selection with localStorage persistence
│   ├── Available models: flash-lite (default), flash, pro
│   ├── Mock model fallback for dev without API key
│   └── Helper exports: generateText(), generateJSON(), robustGenerateContent()
│
├── context-prompting
│   ├── First question generation using resume + role context
│   ├── Prompt construction with interview type, difficulty, resume excerpt
│   └── Question stored in session_questions table after generation
│
└── follow-up-engine
    ├── Next question generation using conversation history
    ├── Previous questions passed as context to avoid repeats
    └── Auto-completion when question count reached
```

### Branch 1: `feature/ai-interviewer/gemini-config`

**What to build:**

- **`app/src/lib/gemini.js`** — AI client module:
  - Initialize `GoogleGenerativeAI` with `VITE_GEMINI_API_KEY`
  - Define `AVAILABLE_MODELS` object: `gemini-2.5-flash-lite` (default), `gemini-2.5-flash`, `gemini-2.5-pro`
  - Model selection persisted in `localStorage` via `getSelectedModel()` / `setSelectedModel()`
  - `getModel()` factory: returns real Gemini model or a mock model if no API key (mock returns hardcoded example responses for local dev)
  - Export helpers:
    - `generateText(prompt)` — calls model, returns trimmed text
    - `generateJSON(prompt)` — calls model with `responseMimeType: "application/json"`, parses and returns JSON
    - `robustGenerateContent(prompt)` — raw text response
  - **`app/src/pages/SettingsPage.jsx`** — Settings page with radio cards for model selection + display name field, saves to localStorage + profiles table

**Covers:** Gemini SDK integration, model flexibility

---

### Branch 2: `feature/ai-interviewer/context-prompting` *(depends on gemini-config)*

**What to build:**

- **First question generation** (in InterviewSessionPage, `generateFirstQuestion` function):
  - Builds prompt: "You are an expert interviewer. Role: {role_title}. Context: {first 1000 chars of resume_text}. Generate the first question. Return text only."
  - Calls `generateText(prompt)`
  - Inserts result into `session_questions` with `question_number: 1`
  - Auto-triggers after session loads if no questions exist yet (with a 500ms debounce guard)

**Covers:** FR-04-01

---

### Branch 3: `feature/ai-interviewer/follow-up-engine` *(depends on context-prompting)*

**What to build:**

- **Next question generation** (in InterviewSessionPage, `generateNextQuestion` function):
  - Checks if question count has been reached → if so, calls `completeInterview()` instead
  - Builds prompt: "Interviewer conducting {type} interview. Context: {first 500 chars resume}. History: {all previous question texts joined by '|'}. Generate next question. Text only."
  - Calls `generateText(prompt)`
  - Inserts into `session_questions` with `question_number: prevQuestions.length + 1`
  - Advances `currentQuestionIndex` and clears the answer textarea
  - Previous questions are passed in the prompt to prevent repeats

**Covers:** FR-04-02, FR-04-03

---

## F-05: AI-Powered Feedback

**Main Branch Path:** `feature/ai-feedback/`

```
feature/ai-feedback/
├── evaluation-logic
│   ├── Answer evaluation prompt (returns JSON: score, strengths, improvements, idealOutline)
│   ├── Uses generateJSON() from gemini.js
│   ├── Score + feedback saved to session_questions row
│   └── Rubric: score 1-10, strengths array, improvements array
│
├── feedback-panel-ui
│   ├── Right-column panel in InterviewSessionPage
│   ├── Score display (X/10)
│   ├── Strengths bullet list
│   ├── Improvements bullet list
│   └── States: placeholder → loading → feedback → error
│
└── summary-generator
    ├── SessionSummaryPage.jsx
    ├── Overall score percentage display
    ├── Aggregated top 3 strengths + top 3 improvements (deduplicated)
    ├── Full transcript: each Q with answer, score, and ideal approach
    └── "Start Another Interview" link
```

### Branch 1: `feature/ai-feedback/evaluation-logic` *(depends on F-04 gemini-config)*

**What to build:**

- **Answer evaluation** (in InterviewSessionPage, `handleAnswerSubmit` function):
  - Builds prompt: "Evaluate answer. Q: {question_text}. A: {user_answer}. Return JSON only: {score:1-10, strengths:[], improvements:[], idealOutline:""}"
  - Calls `generateJSON(prompt)`
  - Updates the `session_questions` row with: `user_answer`, `score`, `feedback_strengths`, `feedback_improvements`, `feedback_ideal`, `answered_at`
  - Updates local state so the feedback panel renders immediately

**Covers:** FR-05-01, FR-05-02

---

### Branch 2: `feature/ai-feedback/feedback-panel-ui` *(depends on evaluation-logic)*

**What to build:**

- **Right column in InterviewSessionPage** — Feedback card that shows:
  - **Before answer submitted:** "Submit your answer to see feedback."
  - **While evaluating:** "Evaluating..." state (button disabled)
  - **After evaluation:** Score (X/10), strengths as `<ul>` list, improvements as `<ul>` list
  - **On error:** "Evaluation failed." error message

**Covers:** FR-05-01, FR-05-04 (ideal answer stored in `feedback_ideal`)

---

### Branch 3: `feature/ai-feedback/summary-generator` *(depends on evaluation-logic)*

**What to build:**

- **`app/src/pages/SessionSummaryPage.jsx`** — Post-interview review page:
  - Fetches session row + all `session_questions` ordered by `question_number`
  - **Overall Performance card:** large score display (e.g., "74%"), interview type + difficulty + date
  - **Two-column strengths/improvements cards:**
    - Collects all `feedback_strengths` and `feedback_improvements` across all questions
    - Deduplicates with `new Set()`, shows top 3 of each
  - **Full Transcript section:** list of all questions, each showing:
    - Question text ("Q1: ...")
    - User's answer in a styled block
    - Score badge (X/10)
    - Ideal approach text if available
  - "Start Another Interview" link → `/setup`
  - "Back to Dashboard" link

**Covers:** FR-05-03

---

## Shared Pages (Built Across Features)

These pages span multiple features. Assign them to whoever's feature they most align with:

### DashboardPage.jsx *(built as part of F-03 or shared)*

- Greeting with user's first name
- Stats row: Total Interviews, Average Score, Strongest Area (computed from all completed sessions)
- Quick action buttons: Start New Interview (`/setup`), Practice Question Bank (`/practice`), Update Resume (`/profile`)
- Recent Activity sidebar: last 5 sessions with type, date, score/status, links to summary or resume

### HistoryPage.jsx *(built as part of F-03)*

- Table of all sessions: date, type, difficulty, status, score
- Actions per row: "Summary" link (completed) or "Resume" link (active), "Delete" button with confirmation

### QuestionBankPage.jsx *(optional — built as part of F-04 or bonus)*

- Hardcoded list of practice questions with category, difficulty, and target role
- Search bar + category filter dropdown
- "Practice" button: creates a 1-question session with the chosen question pre-injected, navigates to `/session/:id`

### SettingsPage.jsx *(built as part of F-04)*

- AI model radio card selector (flash-lite / flash / pro) saved to localStorage
- Display name field saved to profiles table

### Layout Components

- **`Layout.jsx`** — Wraps all protected pages with `<Sidebar />` + `<main>`
- **`Sidebar.jsx`** — Left navigation: Dashboard, New Interview, Question Bank, Analytics & History, Resume & Context, Settings, Log Out

---

## Merge Order

Follow this order to avoid dependency conflicts:

```
Phase 1 (no dependencies — can start in parallel):
  feature/user-management/auth-base
  feature/ai-interviewer/gemini-config

Phase 2 (after auth-base merges):
  feature/user-management/auth-ui
  feature/user-management/route-security
  feature/user-management/db-rls

Phase 3 (after Phase 2 — auth + routes + DB working):
  feature/profile-docs/upload-ui
  feature/interview-mgmt/session-setup

Phase 4 (after their Phase 3 prereqs):
  feature/profile-docs/parsing-engine
  feature/profile-docs/crud-logic
  feature/interview-mgmt/session-logic
  feature/ai-interviewer/context-prompting

Phase 5 (after Phase 4):
  feature/interview-mgmt/session-ui
  feature/ai-interviewer/follow-up-engine
  feature/ai-feedback/evaluation-logic

Phase 6 (after Phase 5):
  feature/ai-feedback/feedback-panel-ui

Phase 7 (final):
  feature/ai-feedback/summary-generator
  DashboardPage + HistoryPage + QuestionBankPage + SettingsPage
```

---

## PR Checklist (Every Pull Request)

1. Branch named exactly as listed above
2. PR title prefixed: `[FEAT]`, `[FIX]`, or `[DOCS]` (e.g., `[FEAT] Add PDF.js resume parsing`)
3. At least 1 teammate reviews + leaves a constructive comment before merge
4. Squash & merge to keep `main` history clean
5. Delete the branch after merge
