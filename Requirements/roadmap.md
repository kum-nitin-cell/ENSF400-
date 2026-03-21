Team Git Branching Roadmap
Following our strategy of One Branch per Sub-Feature, here is the suggested branch structure for the entire AI Mock Interview project. Each Pull Request (PR) should correspond to one of these sub-branches.

🔐 F-01: User Management & Security
Main Branch Path: feature/user-management/
Sub-Branches:
feature/user-management/auth-base: Supabase Client initialization and 
AuthContext.jsx
.
feature/user-management/auth-ui: Login and Sign Up screens + basic form validation.
feature/user-management/route-security: Implementation of 
ProtectedRoute.jsx
 and 
App.jsx
 guards.
feature/user-management/db-rls: Row Level Security policies for data isolation in Postgres.
📄 F-02: Profile & Document Management
Main Branch Path: feature/profile-docs/
Sub-Branches:
feature/profile-docs/upload-ui: Resume/JD upload and text-area components.
feature/profile-docs/parsing-engine: Integration of PDF.js for automated text extraction.
feature/profile-docs/crud-logic: Profile state handling (save, view, delete resume & JD).
⚙️ F-03: Interview Session Management
Main Branch Path: feature/interview-mgmt/
Sub-Branches:
feature/interview-mgmt/session-setup: UI for the "New Interview" configuration screen.
feature/interview-mgmt/session-logic: Methods for starting, pausing, and ending sessions in the DB.
feature/interview-mgmt/session-ui: The main interview interface (question bubbles, answer areas, progress trackers).
🤖 F-04: Intelligent Interview Simulation
Main Branch Path: feature/ai-interviewer/
Sub-Branches:
feature/ai-interviewer/gemini-config: Google Generative AI SDK setup and initial context parsing.
feature/ai-interviewer/context-prompting: Development of the prompt logic for generating tailored questions.
feature/ai-interviewer/follow-up-engine: logic to analyze the transcript and generate contextual follow-ups.
📊 F-05: AI-Powered Feedback
Main Branch Path: feature/ai-feedback/
Sub-Branches:
feature/ai-feedback/evaluation-logic: The AI prompt and logic used to grade individual answers.
feature/ai-feedback/feedback-panel-ui: Real-time display of scores, strengths, and areas for improvement.
feature/ai-feedback/summary-generator: Final session summary logic (averaging scores and recommendations).
📜 F-06: Session History & Tracking
Main Branch Path: feature/history-tracking/
Sub-Branches:
feature/history-tracking/session-list: Dashboard and History list view logic.
feature/history-tracking/transcript-review: Full interactive review of past transcripts.
feature/history-tracking/analytics-view: Score trends and performance metrics visualization.
✅ Best Practices for Pull Requests
PR Naming: Use prefixes like [FEAT], [FIX], or [DOCS] followed by a clear title (e.g., [FEAT] Add PDF.js parsing for resumes).
Reviewers: Assign at least one teammate to Every PR.
No Direct Merges: Never push directly to main. Always go through a Pull Request.
Squash & Merge: Consider squashing commits when merging to keep the main history clean