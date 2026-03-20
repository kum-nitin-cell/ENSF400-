# Software Requirements Specification (SRS) - WBS Dictionary

![AI Mock Interview App Work Breakdown Structure](image.png)

## Table of Contents
- [2. WBS Dictionary](#2-wbs-dictionary)
- [Requirements Changes](#requirements-changes)

---

## 2. WBS Dictionary 
 
| WBS ID | Work Package Name | Description | Deliverables | Assumptions | Constraints | Acceptance Criteria | Related SRS Section | Team Members |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1.1.1** | UI/UX Wireframe | Visual layouts for all application screens (mobile and desktop). | Figma/Draw.io mockups. | Standard UI components will be used. | Must adhere to responsive web layout constraints. | All core screens (Login, Dashboard, Interview, Summary) are designed and approved. | 4.0 User Interfaces | Mika Bobo |
| **1.1.2** | Use Case Diagram(s) | Visual representation of user interactions with the system. | Use Case UML file. | User roles (Guest, Registered) remain fixed. | None. | Diagrams cover all primary functional requirements. | 2.3 User Classes | Tanzim Taseen |
| **1.1.3** | UML Activity Diagram(s) | Flowcharts mapping the logical progression of interview sessions. | Activity UML file. | The system follows sequential question flows. | Must account for AI latency and error handling. | Accurately reflects session start, pause, resume, and feedback loops. | F-03, F-04 | Nitin Kumar |
| **1.1.4** | UML Class Diagram(s) | Object-oriented blueprint of system components and database schema. | Class UML file. | Backend will use an object-oriented framework. | Needs to map to secure data storage requirements. | Defines all key classes (User, Session, Transcript, Content). | 2.1 Product Perspective | Abenezer Erkalo |
| **1.2.1** | User Authentication Interface | Frontend UI components for sign-up, login, and password reset. | React/Frontend components. | Users have a modern web browser. | Cannot store plaintext passwords in client state. | Users can input credentials and see appropriate validation errors. | F-01, 4.1 [Screen A] | Natinael Nega |
| **1.2.2** | Document Upload UI | Frontend interface for users to upload or paste resumes and JDs. | Upload form, Status cards. | Browser supports file uploading protocols. | File sizes and types (PDF/DOCX) must be restricted. | UI successfully accepts files and displays upload status. | F-02, 4.2 [Screen B] | Mika Bobo |
| **1.2.3** | Interview Session Dashboard | Frontend execution environment displaying questions and timer. | Active Interview UI. | Stable internet connection during sessions. | Must update smoothly without full page reloads. | Displays questions sequentially and captures user text input. | F-03, 4.3 & 4.4 Screens | Nitin Kumar |
| **1.2.4** | Feedback & Transcript Viewer | Frontend UI for displaying scores, strengths, and session history. | Summary Card, History List UI. | Sufficient data is returned from the backend. | Must cleanly display large blocks of AI-generated text. | Renders full transcript, actionable feedback, and history trends. | F-05, F-06, 4.5 Screen | Tanzim Taseen |
| **1.3.1** | Authentication & Security API | Backend logic for password hashing, session tokens, and RBAC. | Auth API, Middleware. | External email service is available. | Strict isolation of user data is required. | Verifies users, hashes passwords, issues session tokens, and enforces role-based access. | F-01 | Abenezer Erkalo |
| **1.3.2** | Database Management System | Persistent storage for users, transcripts. | Configured Database. | Users consent to data storage. | Must support quick retrieval for analytics. | Safely stores and retrieves all required session and profile metadata. | 2.6 Assumptions, F-06 | Natinael Nega |
| **1.3.3** | External LLM Integration System | Backend connection to generate prompts and evaluate answers. | LLM API controller. | External LLM remains stable and affordable. | Bound by AI API rate limits and latency. | Sends context and returns formatted questions and rubric scores. | F-04, F-05 | Mika Bobo |
| **1.3.4** | Document Parsing System | Backend logic to extract text and context from uploaded files. | Text extraction service. | Uploaded documents are text-readable. | Accuracy depends on document formatting. | Extracts structured information from PDFs/DOCX files. | F-02 | Nitin Kumar |
| **1.4.1** | Unit Testing Suite | Automated unit tests for core frontend and backend modules, including auth, session logic, parsing, and score formatting, using mocks for external LLM calls. | Unit test source files, runnable test command, test results report with pass fail summary. | Codebase modules can be tested in isolation, external APIs can be mocked or stubbed. | Must not require live LLM calls, must run reliably locally and in CI. | Core modules have unit tests, tests pass consistently, critical flows including authentication, session creation and persist, and feedback rendering are covered. | NFR-11, NFR-12, F-01 to F-06 | Natinael Nega |
| **1.4.2** | Frontend Integration Testing | Integration and end to end tests for primary user flows across screens, including login and sign up, dashboard, new interview setup, interview session, and session summary and history. | Integration and E2E test scripts, execution notes, results log. | Test environment exists, dev build is available, seeded accounts or data exist, routes and components are stable. | Avoid flaky timing due to AI latency, must handle async loading states correctly. | Key journeys run end to end, users can login, upload documents, start a session, answer questions, receive feedback, and view summary and history. | 4.1 to 4.5 User Interfaces, F-01, F-02, F-03, F-05, F-06, NFR-07, NFR-08 | Mika Bobo |
| **1.4.3** | Security & Privacy Analysis | Security review and threat modeling for authentication, RBAC (Guest & Registered only), session handling, file uploads, and storage of resumes and transcripts. Includes privacy checks for account deletion and data handling. | Security checklist, threat model, mitigation notes, verification summary. | Security requirements remain in scope and the chosen authentication/ storage supports secure RBAC. | Use HTTPS/TLS, no plaintext passwords, protect PII, follow retention and deletion requirements. | High-risk issues identified and mitigated. Password hashing, access control, secure transport, and privacy handling meet SRS requirements. | F-01, NFR-03 to NFR-06, 6.0 Communication Interfaces | Nitin Kumar |
| **1.4.4** | Regression Testing | Repeat test execution after changes to ensure core flows remain functional, focusing on auth, upload, session flow, feedback, and history. | Regression checklist, run log with date, build, pass fail, issues found. | Baseline core features exist, team tracks changes and issues. | Limited time, prioritize highest risk workflows and previously broken areas. | No critical regressions in core flows, failures are logged with reproducible steps. | F-01 to F-06, NFR-09 | Natinael Nega |

---

## Requirements Changes 
 
> [!NOTE]
> **Requirements changes from Assignment 1 SRS:** 
> 
> * Removed Feature F-07: Administration & Moderation (FR-07-01 to FR-07-04) due to prototype scope/time constraints. Since the community component is not being implemented in this iteration, moderation/admin tooling is not required for the current scope. 
> 
> * Removed Community Sharing / Community Posts from scope for this iteration. Any functionality related to publishing interview content to a community space is deferred to future work. 
> 
> * Removed “Share Anonymized” (Session Summary screen action) for this iteration because it depends on the community sharing feature and moderation controls. Users will still be able to view their own session summary and history, but will not be able to publish anonymized sessions publicly in the prototype.totype. 
