# AI Mock Interview App — Implementation Roadmap

**Tech Stack:** React (frontend), Supabase (auth + database), Google Gemini API (AI), PDF.js (parsing)

**Git Rule:** Every sub-branch below = 1 Pull Request. Never merge directly to `main`.

---

## Project Setup (Do First, Together)

```bash
npx create-react-app ai-mock-interview
cd ai-mock-interview
npm install @supabase/supabase-js react-router-dom
```

Create a shared Supabase project. One person sets up the initial `main` branch with:

- `/src/App.jsx` — base router shell
- `/src/supabaseClient.js` — empty placeholder
- `/src/components/` — empty folder
- `/src/pages/` — empty folder
- `/src/context/` — empty folder
- `.env` with `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY`

Push this skeleton to `main`. Everyone pulls before starting their feature.

---

## F-01: User Management & Security

**Owner:** 1 person
**Main Branch Path:** `feature/user-management/`

```
feature/user-management/
├── auth-base
│   ├── Supabase Client initialization
│   └── AuthContext.jsx
│
├── auth-ui
│   ├── Login screen
│   ├── Sign Up screen
│   └── Basic form validation
│
├── route-security
│   ├── ProtectedRoute.jsx
│   └── App.jsx guards
│
└── db-rls
    ├── RLS policies
    └── Postgres data isolation
```

### Branch 1: `feature/user-management/auth-base`

**Files to create/edit:**

- **`src/supabaseClient.js`** — Initialize Supabase client using env vars (`createClient(url, anonKey)`)
- **`src/context/AuthContext.jsx`** — React context that:
  - Stores current `user` and `session` in state
  - On mount, calls `supabase.auth.getSession()` to restore session
  - Subscribes to `supabase.auth.onAuthStateChange()` to react to login/logout
  - Exposes `signUp()`, `signIn()`, `signOut()`, `resetPassword()` functions
  - Provides `loading` boolean for initial session check
- **`src/App.jsx`** — Wrap entire app in `<AuthProvider>`

**What this achieves:** Any component anywhere in the app can call `useAuth()` to get the current user or trigger login/logout. This is the foundation everything else depends on.

---

### Branch 2: `feature/user-management/auth-ui` *(depends on auth-base)*

**Files to create:**

- **`src/pages/LoginPage.jsx`** — Contains a tabbed or toggled view with two modes:
  - **Login mode:** email input, password input (masked), "Remember me" checkbox, "Forgot password?" link, "Log In" button, link to switch to Sign Up
  - **Sign Up mode:** full name input (optional), email input, password input, confirm password input, terms checkbox, "Sign Up" button, note about verification email
- **`src/pages/ForgotPasswordPage.jsx`** (or modal) — email input + "Send reset link" button, shows confirmation message after submit
- **Validation logic** (inline or `src/utils/validation.js`):
  - Email format check (regex or HTML5 `type="email"`)
  - Password minimum length
  - Confirm password must match
  - Terms checkbox required for sign up
  - Inline error messages beneath each field
  - Banner for auth errors ("Invalid credentials", etc.)

**What this achieves:** FR-01-01, FR-01-02, FR-01-03, FR-01-04, FR-01-05. Users can create accounts and log in. Supabase handles email verification, password hashing, and token management automatically.

---

### Branch 3: `feature/user-management/route-security` *(depends on auth-base)*

**Files to create/edit:**

- **`src/components/ProtectedRoute.jsx`** — Wrapper component that:
  - Reads `user` and `loading` from `useAuth()`
  - If `loading` → shows spinner/loading screen
  - If no `user` → redirects to `/login` using `<Navigate>`
  - If `user` exists → renders `<Outlet />` or `children`
- **`src/App.jsx`** — Set up React Router with:
  - Public routes: `/login`, `/forgot-password`
  - Protected routes (wrapped in `<ProtectedRoute>`): `/dashboard`, `/profile`, `/interview/*`, `/history`
  - Default redirect: unauthenticated → `/login`, authenticated → `/dashboard`

**What this achieves:** FR-01-07, FR-01-08. Nobody can access app features without logging in. Session expiry handled by Supabase.

---

### Branch 4: `feature/user-management/db-rls`

**No React files** — this is Supabase dashboard / SQL work:

- Enable Row Level Security on every table (`profiles`, `resumes`, `job_descriptions`, `sessions`, `transcripts`, `feedback`)
- Write RLS policies:
  - `SELECT`: `auth.uid() = user_id`
  - `INSERT`: `auth.uid() = user_id`
  - `UPDATE`: `auth.uid() = user_id`
  - `DELETE`: `auth.uid() = user_id`
- Save all SQL as a migration file: `supabase/migrations/001_rls_policies.sql`
- Create the `profiles` table: `id (uuid, FK to auth.users)`, `full_name`, `created_at`
- Set up a trigger: on new user signup → auto-insert into `profiles`

**What this achieves:** FR-01-06. User A can never see User B's data, even with direct API calls.

---

## F-02: Profile & Document Management

**Owner:** 1 person
**Main Branch Path:** `feature/profile-docs/`

```
feature/profile-docs/
├── upload-ui
│   ├── Resume upload component (PDF/DOCX/paste)
│   ├── Job Description input component
│   └── File type validation
│
├── parsing-engine
│   ├── PDF.js integration
│   └── Text extraction from uploaded files
│
└── crud-logic
    ├── Save resume & JD to Supabase
    ├── View current resume & JD
    ├── Replace / delete resume & JD
    └── Profile page state management
```

### Branch 1: `feature/profile-docs/upload-ui`

**Files to create:**

- **`src/pages/ProfilePage.jsx`** — Main profile page layout with two sections:
  - **Resume section:** shows current resume status (Uploaded / Missing), upload button, "or paste text" textarea, delete button
  - **Job Description section:** shows current JD status, text area to type/paste JD, upload button for JD file, delete button
- **`src/components/FileUpload.jsx`** — Reusable file upload component that:
  - Accepts `accept` prop (e.g., `.pdf,.docx`)
  - Shows file name after selection
  - Validates file type and size (reject > ~5MB)
  - Calls `onFileSelect` callback with the file
- **`src/components/ResumeStatus.jsx`** — Status card: "Resume: Uploaded" or "Resume: Missing — Upload one to get started"
- **`src/components/JDStatus.jsx`** — Same pattern for job description

**What this achieves:** FR-02-01, FR-02-02. Users have a clear place to manage their documents.

---

### Branch 2: `feature/profile-docs/parsing-engine` *(depends on upload-ui)*

**Install:** `npm install pdfjs-dist`

**Files to create:**

- **`src/utils/parsePDF.js`** — Function that:
  - Takes a `File` object
  - Uses PDF.js to load the file as ArrayBuffer
  - Iterates through each page, calls `page.getTextContent()`
  - Concatenates all text items into a single string
  - Returns the extracted text
- **`src/utils/parseDocument.js`** — Router function that:
  - If PDF → calls `parsePDF()`
  - If plain text / pasted → returns as-is
  - If DOCX → use `mammoth` library or inform user to paste text
  - Returns `{ rawText, fileName, fileType }`

**What this achieves:** FR-02-04. The extracted text becomes the context the AI uses to generate tailored questions.

---

### Branch 3: `feature/profile-docs/crud-logic` *(depends on upload-ui + parsing-engine)*

**Supabase tables** (migration `002_documents.sql`):

- `resumes`: `id`, `user_id`, `file_name`, `raw_text`, `created_at`, `updated_at`
- `job_descriptions`: `id`, `user_id`, `title`, `raw_text`, `created_at`, `updated_at`
- Optionally store the actual file in Supabase Storage bucket `documents`

**Files to create/edit:**

- **`src/services/resumeService.js`** — Functions:
  - `saveResume(userId, fileName, rawText)` — upsert into `resumes` table
  - `getResume(userId)` — fetch current resume
  - `deleteResume(userId)` — delete from table and storage
- **`src/services/jdService.js`** — Same pattern:
  - `saveJD(userId, title, rawText)`
  - `getJD(userId)` or `getJDs(userId)` if supporting multiple
  - `deleteJD(userId, jdId)`
- **`src/pages/ProfilePage.jsx`** — Wire everything up:
  - On mount: fetch current resume and JD, display status
  - On upload: parse file → `saveResume()` → update UI
  - On paste: `saveResume()` with pasted text
  - On delete: `deleteResume()` → update UI
  - Same flow for JD
  - Show success/error toasts

**What this achieves:** FR-02-03. Full CRUD lifecycle for both documents.

---

## F-03: Interview Session Management

**Owner:** 1 person
**Main Branch Path:** `feature/interview-mgmt/`

```
feature/interview-mgmt/
├── session-setup
│   ├── New Interview configuration screen
│   ├── Resume/JD selector dropdowns
│   ├── Interview type selector (Behavioral/Technical/Mixed)
│   ├── Difficulty selector
│   ├── Question count input
│   └── Follow-up toggle
│
├── session-logic
│   ├── Create session record in DB
│   ├── Start session (status = active)
│   ├── Pause session (status = paused)
│   ├── End session (status = completed)
│   └── Timestamp tracking per question
│
└── session-ui
    ├── Main interview interface
    ├── Question display card
    ├── Answer text area
    ├── Progress tracker (Q3/10)
    ├── Submit / Pause / End controls
    └── Timer (optional)
```

### Branch 1: `feature/interview-mgmt/session-setup`

**Files to create:**

- **`src/pages/NewInterviewPage.jsx`** — Step-by-step setup form:
  - **Step 1 — Context:**
    - Resume dropdown (fetches from `resumes` table, default: most recent)
    - JD dropdown (fetches from `job_descriptions` table, optional)
    - If no resume: warning + link to Profile, or "Proceed without resume"
    - Optional: industry dropdown + role title dropdown (hardcoded lists fine)
  - **Step 2 — Settings:**
    - Interview type: radio buttons — Behavioral / Technical / Mixed
    - Difficulty: dropdown — Easy / Medium / Hard
    - Number of questions: number input or slider (min 3, max 20, default 10)
    - Toggle: "Enable follow-up questions" (on by default)
    - Toggle: "Time limit per question" (optional, off by default)
  - **Step 3 — Confirm & Start:**
    - Summary of all selections
    - "Start Interview" button
    - Note: "You can pause and resume later."
- **`src/utils/sessionConfig.js`** — Validation: question count in range, resume required or explicitly skipped

**What this achieves:** FR-03-01, FR-03-02, FR-04-05. Users configure exactly what kind of interview they want.

---

### Branch 2: `feature/interview-mgmt/session-logic` *(depends on session-setup)*

**Supabase tables** (migration `003_sessions.sql`):

- `sessions`: `id`, `user_id`, `resume_id (nullable)`, `jd_id (nullable)`, `interview_type`, `difficulty`, `num_questions`, `follow_ups_enabled`, `time_limit`, `status` (enum: active/paused/completed), `started_at`, `paused_at`, `completed_at`, `created_at`
- `transcript_entries`: `id`, `session_id`, `question_number`, `question_text`, `answer_text`, `asked_at` (timestamp), `answered_at` (timestamp), `is_follow_up` (boolean)

**Files to create:**

- **`src/services/sessionService.js`** — Functions:
  - `createSession(config)` — insert into `sessions` with status `active`, return session ID
  - `pauseSession(sessionId)` — update status to `paused`, set `paused_at`
  - `resumeSession(sessionId)` — update status back to `active`
  - `endSession(sessionId)` — update status to `completed`, set `completed_at`
  - `getSession(sessionId)` — fetch session with config
  - `getActiveSessions(userId)` — fetch paused/active sessions for resume-ability
  - `saveTranscriptEntry(sessionId, entry)` — insert question/answer with timestamps
  - `getTranscript(sessionId)` — fetch all entries ordered by `question_number`

**What this achieves:** FR-03-03, FR-03-04. All session state is persisted in the database.

---

### Branch 3: `feature/interview-mgmt/session-ui` *(depends on session-logic)*

**Files to create:**

- **`src/pages/InterviewPage.jsx`** — Main interview screen, two-column layout:
  - **Header bar:** session title ("Mock Interview: Mixed"), progress ("Q3/10"), optional countdown timer
  - **Left column (main):**
    - Question card: displays current question text
    - Answer textarea: large multiline input
    - Control buttons: "Submit Answer" (primary), "Pause" (secondary), "End Session" (danger/red)
  - **Right column (side panel):** placeholder for now — will be filled by F-05. Show "Submit your answer to get feedback" as placeholder
- **`src/components/QuestionCard.jsx`** — Displays question text, question number, optional "follow-up" badge
- **`src/components/ProgressBar.jsx`** — Shows `currentQuestion / totalQuestions` visually
- **`src/components/InterviewControls.jsx`** — Submit, Pause, End buttons with states:
  - Submit disabled if answer textarea empty
  - Pause → confirmation modal → saves state → redirect to dashboard
  - End → confirmation modal → `endSession()` → redirect to summary
- **`src/components/Timer.jsx`** (optional) — Countdown per question if time limit configured

**Flow logic in InterviewPage:**

1. On mount: load session config + existing transcript entries (for resumed sessions)
2. Set `currentQuestionIndex` based on entries count
3. On "Submit Answer": save transcript entry with timestamps → advance to next question
4. When `currentQuestionIndex >= numQuestions`: auto-trigger end session

**What this achieves:** FR-03-05. The full interview interface users interact with.

---

## F-04: Intelligent Interview Simulation

**Owner:** 1 person
**Main Branch Path:** `feature/ai-interviewer/`

```
feature/ai-interviewer/
├── gemini-config
│   ├── Google Generative AI SDK setup
│   ├── API key management (.env)
│   └── Base AI client wrapper
│
├── context-prompting
│   ├── System prompt construction
│   ├── Resume + JD context injection
│   ├── Question generation by type/difficulty
│   └── Industry/role-aware prompting
│
└── follow-up-engine
    ├── Transcript analysis for follow-ups
    ├── Follow-up question generation
    └── Duplicate question prevention
```

### Branch 1: `feature/ai-interviewer/gemini-config`

**Install:** `npm install @google/generative-ai`

**Files to create:**

- **`.env` additions:** `REACT_APP_GEMINI_API_KEY=your_key_here`
- **`src/services/aiClient.js`** — Initialize and export the Gemini client:
  - Import `GoogleGenerativeAI` from the SDK
  - Create instance with API key from env
  - Export `getModel()` → returns `genAI.getGenerativeModel({ model: "gemini-pro" })`
  - Export `generateContent(prompt)` → calls model, returns text response
  - Include error handling for API errors and rate limits

> **Note:** Calling AI API from frontend exposes your API key. For a course project this is acceptable. In production, route through a backend proxy.

**What this achieves:** A single reusable AI client that both F-04 and F-05 use.

---

### Branch 2: `feature/ai-interviewer/context-prompting` *(depends on gemini-config)*

**Files to create:**

- **`src/services/promptBuilder.js`** — Functions to construct prompts:
  - `buildInterviewPrompt({ resumeText, jdText, interviewType, difficulty, numQuestions, industry, role })` — Returns a structured prompt:
    ```
    You are an expert interviewer conducting a {type} interview for a {role} position.
    Difficulty level: {difficulty}.

    Candidate's resume:
    {resumeText}

    Job description:
    {jdText}

    Generate {numQuestions} interview questions that:
    - Are tailored to the candidate's experience and the job requirements
    - Match the {type} interview style
    - Match {difficulty} difficulty level
    - Cover different aspects of the role

    Return as JSON array: [{ "question": "...", "topic": "..." }]
    ```
  - Handle missing context gracefully (no resume → generic questions for role, no JD → resume only)
- **`src/services/interviewAI.js`** — Orchestrator:
  - `generateQuestions(sessionConfig, resumeText, jdText)` — Calls `buildInterviewPrompt()` → `generateContent()` → parse JSON → return question array
  - Parse AI response: try `JSON.parse`, strip markdown code blocks if present
  - Validate: ensure each item has a `question` field, correct count

**What this achieves:** FR-04-01, FR-04-05. Questions tailored to the specific user and role.

---

### Branch 3: `feature/ai-interviewer/follow-up-engine` *(depends on context-prompting)*

**Files to create:**

- **`src/services/followUpEngine.js`** — Functions:
  - `generateFollowUp({ previousQuestion, userAnswer, resumeText, jdText, askedQuestions })` — Prompt:
    ```
    You are conducting a follow-up in an interview.

    Previous question: {previousQuestion}
    Candidate's answer: {userAnswer}

    Generate ONE follow-up question that:
    - Digs deeper into something they mentioned
    - Or probes an area they didn't fully address
    - Is different from these already-asked questions: {askedQuestions}

    Return only the follow-up question text.
    ```
  - `shouldGenerateFollowUp(sessionConfig, currentQuestionIndex)` — Logic:
    - Only if `follow_ups_enabled` is true
    - Not on the last question
    - Every 2-3 questions, or based on answer quality
  - `getAskedQuestions(transcript)` — Extract all questions already asked (prevents repeats)
- **`src/pages/InterviewPage.jsx`** — Update the flow:
  - After submit, check `shouldGenerateFollowUp()`
  - If yes → `generateFollowUp()` → display as next question (mark `is_follow_up: true`)
  - If no → show next pre-generated question
  - On AI error → fall back to next pre-generated question

**What this achieves:** FR-04-02, FR-04-03, FR-04-04. Dynamic interview, not a static question list.

---

## F-05: AI-Powered Feedback

**Owner:** 1 person
**Main Branch Path:** `feature/ai-feedback/`

```
feature/ai-feedback/
├── evaluation-logic
│   ├── Answer grading prompt
│   ├── Rubric (clarity, relevance, completeness)
│   ├── Score parsing from AI response
│   └── Strengths/gaps extraction
│
├── feedback-panel-ui
│   ├── Score display (e.g., 7/10)
│   ├── Strengths bullet list
│   ├── Improvements bullet list
│   ├── "Show ideal outline" button
│   └── Integration into InterviewPage right panel
│
└── summary-generator
    ├── Session summary page
    ├── Overall score calculation
    ├── Aggregated strengths & improvements
    ├── Full transcript review (collapsible)
    └── "Start Another Interview" action
```

### Branch 1: `feature/ai-feedback/evaluation-logic` *(depends on F-04 gemini-config)*

**Files to create:**

- **`src/services/feedbackAI.js`** — Functions:
  - `evaluateAnswer({ question, answer, resumeText, jdText, interviewType })` — Prompt:
    ```
    You are evaluating an interview answer.

    Question: {question}
    Candidate's answer: {answer}
    Interview type: {interviewType}

    Evaluate on these criteria (each scored 1-10):
    1. Clarity - How clearly did they communicate?
    2. Relevance - How relevant is the answer to the question?
    3. Completeness - How thorough is the answer?

    Also provide:
    - 2-3 specific strengths
    - 2-3 specific areas for improvement
    - An overall score out of 10

    Return as JSON:
    {
      "clarity": 7, "relevance": 8, "completeness": 6, "overall": 7,
      "strengths": ["...", "..."],
      "improvements": ["...", "..."]
    }
    ```
  - `generateIdealAnswer({ question, jdText, interviewType })` — Prompt for sample ideal answer outline (FR-05-04)
  - `parseFeedbackResponse(aiResponse)` — Safe JSON parse with defaults on failure

**Supabase table** (migration `004_feedback.sql`):

- `answer_feedback`: `id`, `session_id`, `transcript_entry_id`, `clarity_score`, `relevance_score`, `completeness_score`, `overall_score`, `strengths (jsonb)`, `improvements (jsonb)`, `created_at`

**Files to create:**

- **`src/services/feedbackService.js`**:
  - `saveFeedback(sessionId, entryId, feedback)` — insert into `answer_feedback`
  - `getFeedbackForEntry(entryId)` — fetch feedback for one answer
  - `getAllFeedbackForSession(sessionId)` — fetch all feedback for summary

**What this achieves:** FR-05-01, FR-05-02. Every answer gets scored with specific feedback.

---

### Branch 2: `feature/ai-feedback/feedback-panel-ui` *(depends on evaluation-logic)*

**Files to create:**

- **`src/components/FeedbackPanel.jsx`** — Right-side panel on interview screen:
  - **Before submit:** placeholder "Submit your answer to get feedback"
  - **Loading:** spinner + "Analyzing your answer..."
  - **After feedback:**
    - Overall score (e.g., "7/10" in colored circle — green 7+, yellow 4-6, red 1-3)
    - Sub-scores: Clarity, Relevance, Completeness (small bars or numbers)
    - Strengths: green bullet list
    - Improvements: orange bullet list
    - Button: "Show Ideal Answer Outline" → calls `generateIdealAnswer()` → expandable section
  - **Error:** "Feedback unavailable — Retry" button
- **`src/pages/InterviewPage.jsx`** — Update:
  - After submit: call `evaluateAnswer()` in parallel with saving transcript
  - Pass feedback to `<FeedbackPanel />`
  - Save to DB via `saveFeedback()`
  - "Next Question" → feedback panel resets

**What this achieves:** FR-05-01, FR-05-04. Real-time feedback during the interview.

---

### Branch 3: `feature/ai-feedback/summary-generator` *(depends on evaluation-logic + feedback-panel-ui)*

**Files to create:**

- **`src/pages/SessionSummaryPage.jsx`** — Displayed after ending a session:
  - **Summary card (top):**
    - Overall session score: average of all `overall_score` values, displayed as "74/100"
    - Top 3 strengths: most frequently mentioned across all answers
    - Top 3 improvements: most frequently mentioned
  - **Action buttons:**
    - "View Full Transcript" (scrolls or switches tab)
    - "Start Another Interview" → `/new-interview`
  - **Transcript section:**
    - Collapsible list of all questions
    - Each: question text, answer (truncated), score badge
    - Expand: full answer, full feedback, sub-scores
- **`src/services/summaryService.js`**:
  - `calculateSessionSummary(feedbackArray)` — Computes:
    - Average overall score
    - Average per-criterion scores
    - Top 3 strengths (count occurrences, pick most frequent)
    - Top 3 improvements (same logic)
- **`src/pages/InterviewPage.jsx`** — When session ends, navigate to `/session/:sessionId/summary`

**What this achieves:** FR-05-03. Users see overall performance and can review everything.

---

## Dashboard (Shared — Build After F-01 is Merged)

**File:** `src/pages/DashboardPage.jsx`

- Quick action buttons: "New Interview", "Upload Resume", "Add Job Description"
- Resume/JD status cards (from F-02 services)
- Recent sessions list (from F-03 services): date, type, score, "View Summary" link
- Empty states: no resume → warning + CTA, no sessions → "Start your first interview"

---

## Merge Order

Follow this order to avoid dependency conflicts:

```
Phase 1 (parallel — no dependencies):
  F-01/auth-base
  F-04/gemini-config

Phase 2 (after auth-base merges):
  F-01/auth-ui
  F-01/route-security
  F-01/db-rls

Phase 3 (after Phase 2 — auth working):
  F-02/upload-ui
  F-03/session-setup

Phase 4 (after their Phase 3 prereqs):
  F-02/parsing-engine
  F-02/crud-logic
  F-03/session-logic
  F-04/context-prompting

Phase 5 (after Phase 4):
  F-03/session-ui
  F-04/follow-up-engine
  F-05/evaluation-logic

Phase 6 (after Phase 5):
  F-05/feedback-panel-ui

Phase 7 (final):
  F-05/summary-generator
  Dashboard page
```

---

## PR Checklist (Every Pull Request)

1. Branch named exactly as listed above
2. PR title prefixed: `[FEAT]`, `[FIX]`, or `[DOCS]` (e.g., `[FEAT] Add PDF.js parsing for resumes`)
3. At least 1 teammate reviews + leaves a constructive comment before merge
4. Squash & merge to keep `main` history clean
5. Delete the branch after merge
