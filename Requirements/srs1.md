# Software Requirements Specification (SRS) - AI Mock Interview App

## Table of Contents
- [1. Introduction](#1-introduction)
  - [1.1 Scope](#11-scope)
  - [1.2 Intended Audience](#12-intended-audience)
  - [1.3 Definitions, Acronyms, Abbreviations](#13-definitions-acronyms-abbreviations)
- [2. Overall Description](#2-overall-description)
  - [2.1 Product Perspective](#21-product-perspective)
  - [2.2 Product Functions](#22-product-functions)
  - [2.3 User Classes and Characteristics](#23-user-classes-and-characteristics)
  - [2.4 Operating Environment](#24-operating-environment)
  - [2.5 Design and Implementation Constraints](#25-design-and-implementation-constraints)
  - [2.6 Assumptions and Dependencies](#26-assumptions-and-dependencies)
- [3.0 System Features](#30-system-features)
  - [F-01: User Management & Security](#f-01-user-management--security)
  - [F-02: Profile & Document Management](#f-02-profile--document-management)
  - [F-03: Interview Session Management](#f-03-interview-session-management)
  - [F-04: Intelligent Interview Simulation](#f-04-intelligent-interview-simulation)
  - [F-05: AI-Powered Feedback](#f-05-ai-powered-feedback)
  - [F-06: Session History & Tracking](#f-06-session-history--tracking)
  - [F-07: Administration & Moderation](#f-07-administration--moderation)
- [4.0 User Interfaces](#40-user-interfaces)
  - [4.1 Screen A: Login / Sign Up](#41-screen-a-login--sign-up)
  - [4.2 Screen B: Dashboard](#42-screen-b-dashboard)
  - [4.3 Screen C: New Interview Setup](#43-screen-c-new-interview-setup)
  - [4.4 Screen D: Interview Session](#44-screen-d-interview-session)
  - [4.5 Screen E: Session Summary](#45-screen-e-session-summary)
- [5.0 Software Interfaces](#50-software-interfaces)
- [6.0 Communication Interfaces](#60-communication-interfaces)
- [7.0 Non-Functional Requirements](#70-non-functional-requirements)
  - [Performance](#performance)
  - [Security & Privacy](#security--privacy)
  - [Usability](#usability)
  - [Reliability & Availability](#reliability--availability)
  - [Maintainability](#maintainability)
  - [Accessibility](#accessibility)

---

## 1. Introduction 
 
Many job seekers struggle to effectively prepare for interviews due to a lack of personalized practice, unclear expectations for specific roles, and limited feedback on their performance. Generic interview preparation resources, or a lack of structured preparation altogether, often fail to adequately prepare individuals for the types of questions they will be asked or how to respond clearly and effectively, which can ultimately reduce their chances of securing employment. 
 
This project aims to address this problem by developing an AI-powered mock interview application that analyzes a user’s resume and a target job description to generate tailored interview questions. The system will simulate interview scenarios relevant to the role and provide structured feedback on responses, focusing on clarity, relevance, and confidence. Where available, aggregated and anonymized data from similar roles may be used to improve question relevance. 
 
## 1.1 Scope 
The AI Mock Interview App is a web-based application designed to help job seekers practice and improve their technical and behavioral interview skills through AI-driven interview simulations. Users upload a resume and provide a job description or target role, which the system analyzes to generate role-specific, context-aware interview questions. 

The system collects user responses and provides real-time feedback, including performance scores, strengths, weaknesses, and actionable improvement suggestions. Interview sessions are stored to enable progress tracking, allowing users to review past transcripts, feedback, and performance trends over time. 

The application also includes a community-based learning component where users can learn from anonymized successful interview examples, shared strategies, and best practices. Privacy is preserved through anonymization, moderation, and content controls. 

The scope of the system includes resume and job description analysis, interview question generation, response evaluation, and basic feedback delivery. The system is intended solely for interview practice and skill improvement. It does not make real hiring decisions, guarantee interview success, interact with employers, or integrate with company recruitment or applicant tracking systems. 

## 1.2 Intended Audience 
This SRS is intended for:  
1. Course instructor/TA for evaluation 
2. The project team for implementation planning 
3. Quality assurance reviewers for designing test cases 
4. Stakeholders/potential users to validate the scope and requirements 
 
## 1.3 Definitions, Acronyms, Abbreviations 

| Term | Definition |
| :--- | :--- |
| **AI** | Artificial Intelligence. |
| **Mock Interview** | A simulated interview environment used for practice purposes. |
| **Resume Parsing** | The automated extraction of structured information from a resume document. |
| **LLM** | Large Language Model used to generate questions and feedback. |
| **JD** | Job Description. |
| **Transcript** | A time-ordered record of questions and user answers for a session. |
| **Session** | A single mock interview attempt containing configuration, questions, answers, and feedback. |
| **Rubric** | A scoring guideline used by the system to evaluate answers. |
| **PII** | Personally Identifiable Information. |

2.1 Product Perspective 
The AI Mock Interview App is a standalone, self-contained web application intended to be used independently by job seekers. Users interact with the system through a web-based user interface (client), while a backend service manages authentication, session logic, and persistent storage. The backend integrates with an external AI/LLM service (e.g., Gemini or another LLM API based on price to value and speed ratio) to generate interview questions, follow-up prompts, and evaluate answers. The system stores user accounts, uploaded resume/JD metadata, interview session configurations, transcripts, scores, and analytics in a database. All core functionality is contained within the application itself, with third-party services used only where required (e.g., AI, email delivery). 
### 2.2 Product Functions 
At a high level, the system provides the following key functions: 
1. Secure user management (registration, login/logout, password reset) 
2. Resume and job description management (upload/replace/delete, basic extraction of relevant context) 
3. AI-driven mock interview simulation (behavioral/technical/mixed modes, follow-up questions, adjustable difficulty) 
4. AI-powered feedback (scoring, strengths/gaps, improvement suggestions, and optional “ideal answer” outlines) 
5. Session history and progress tracking (saved transcripts and session history) 

### 2.3 User Classes and Characteristics 
The system supports the following user classes: 
1. **Guest (Optional / Limited Access)**: Can browse public or curated community examples (if enabled), but cannot run interviews, upload documents, or store history. 
2. **Registered User / Customer (Primary User)**: Job seekers who can create and manage their profile, upload resumes and job descriptions, run mock interview sessions, receive feedback, and view session history. Registered users cannot access internal configurations or other users’ data. 

### 2.4 Operating Environment 
The primary operating environment is a modern web browser (Chrome, Firefox, Safari, Edge) on desktop and mobile devices. The application is designed to be cross-platform and platform-independent, supporting common operating systems through browser-based access. The backend runs in a server environment (cloud or local) with access to: 
1. A persistent database 
2. External AI APIs over HTTPS/TLS 
3. Email delivery services (verification/password reset) 
 
If development time permits, a dedicated mobile application may be explored, but web-based deployment remains the main target. 

### 2.5 Design and Implementation Constraints 
The system design is constrained by: 
1. Third-party AI service limitations (cost, rate limits, uptime, response latency), requiring controlled use of AI-powered features. 
2. Security and privacy requirements for sensitive user data (resumes, transcripts, interview responses). Sensitive information should not be stored on the client side, and access must be strongly controlled. 
3. Course timeline, budget, and team experience constraints, which limit scope to a prototype-level application rather than a fully commercial product. 
4. Authentication and secure storage requirements, including strong password handling and protections against unauthorized access. 
5. Browser compatibility constraints due to differences across UI frameworks and device types. 

### 2.6 Assumptions and Dependencies 
The system assumes that users provide readable resumes in PDF or DOCX format, or as properly formatted pasted text, along with accurate and complete job descriptions. It also assumes that users consent to the storage of interview-related data, including transcripts, scores, and analytics, for the purposes of history and performance tracking. In addition, users are expected to have a stable and sufficiently fast internet connection to upload documents and use AI-driven features without interruption. Finally, it is assumed that the development team maintains effective collaboration and communication throughout the duration of the project. 

The system depends on an external AI or LLM provider API, such as Gemini or another comparable service, for generating interview questions and evaluating responses. It also relies on an email service to support account verification and password reset functionality. A database service is required to store user accounts, document metadata, interview sessions, transcripts, and analytics data. Continued access to the necessary web technologies and frameworks, including Node.js, React, and supporting libraries, is also essential for development and deployment. In addition, optional third-party libraries or services may be used to support features such as resume parsing.
  
 
 
## 3.0 System Features 
The following requirements define the administrative control and moderation capabilities of the system. These features ensure that community content is properly managed, policy violations are addressed, and administrators have the necessary tools to monitor and maintain the integrity of the platform. 
 
| Feature ID | Feature Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| **F-01** | User Management & Security | Account registration, authentication, and secure data handling. | 🔴 High |
| **F-02** | Profile & Document Management | Resume/JD upload and management for interview context. | 🔴 High |
| **F-03** | Interview Session Management | Create, configure, start, and complete mock interview sessions. | 🔴 High |
| **F-04** | Intelligent Interview Simulation | Context-aware question generation based on resume, JD, and prior answers. | 🔴 High |
| **F-05** | AI-Powered Feedback | Real-time answer evaluation, scoring, and suggestions. | 🔴 High |
| **F-06** | Session History & Tracking | Persistent transcripts and analytics to track improvement over time. | 🟡 Medium |

### F-01: User Management & Security 
* **FR-01-01**: The system shall allow users to register using an email address and password. 
* **FR-01-02**: The system shall verify ownership of an email address (e.g., via verification link or code) before activating an account. 
* **FR-01-03**: The system shall allow users to log in and log out securely. 
* **FR-01-04**: The system shall provide a password reset mechanism for verified users. 
* **FR-01-05**: The system shall store passwords using a one-way salted hash and shall not store plaintext passwords. 
* **FR-01-06**: The system shall restrict access to user data to the owning user and authorized admins only (role-based access control). 
* **FR-01-07**: The system shall authenticate users before granting access to platform features. 
* **FR-01-08**: The system shall protect user accounts from unauthorized access (e.g., session security/timeouts). 
 
### F-02: Profile & Document Management 
* **FR-02-01**: The system shall allow a user to upload a resume document (PDF/DOCX) or paste resume text. 
* **FR-02-02**: The system shall allow a user to enter or upload a job description (JD) for a target role. 
* **FR-02-03**: The system shall allow a user to view, replace, or delete their uploaded resume/JD. 
* **FR-02-04**: The system shall extract relevant structured information from the resume/JD for interview context (e.g., skills, experiences). 

### F-03: Interview Session Management 
* **FR-03-01**: The system shall allow a user to create a new interview session using their resume and/or a selected JD. 
* **FR-03-02**: The system shall allow a user to configure a session (e.g., interview type: behavioral/technical/mixed; number of questions; difficulty). 
* **FR-03-03**: The system shall allow a user to start, end, and (optionally) pause/resume a session. 
* **FR-03-04**: The system shall timestamp each question and user answer within a session. 
* **FR-03-05**: The system shall present questions in a structured interview format (e.g., sequential questions with progress). 

### F-04: Intelligent Interview Simulation 
* **FR-04-01**: The system shall generate an initial set of interview questions tailored to the user’s resume and selected JD. 
* **FR-04-02**: The system shall generate follow-up questions based on the user’s previous answers to simulate a realistic interview flow. 
* **FR-04-03**: The system shall avoid repeating previously asked questions within the same session unless explicitly configured. 
* **FR-04-04**: The system shall allow the user to provide feedback (e.g., “too easy”, “more system design”) and adapt subsequent questions accordingly. 
* **FR-04-05**: The system shall allow users to select an industry and job role to guide question generation (when JD is not provided or to refine context). 

### F-05: AI-Powered Feedback 
* **FR-05-01**: After each answer, the system shall provide feedback including strengths, gaps, and concrete improvement suggestions. 
* **FR-05-02**: The system shall compute and display a score for each answer using a defined rubric (e.g., clarity, relevance, completeness). 
* **FR-05-03**: The system shall provide an overall session summary score and prioritized recommendations. 
* **FR-05-04**: The system shall allow the user to request a sample or ideal answer outline for learning purposes. 
 
### F-06: Session History & Tracking 
* **FR-06-01**: The system shall persist all completed sessions, including configuration, transcript, and feedback. 
* **FR-06-02**: The system shall allow a user to view a list of past sessions with dates and summary scores. 
* **FR-06-03**: The system shall allow a user to open a session to view the full transcript and feedback details. 
* **FR-06-04**: The system shall display progress analytics over time (e.g., score trends by interview type). 
* **FR-06-05**: The system shall allow users to delete/remove saved sessions. 

### F-07: Administration & Moderation 
* **FR-07-01**: The system shall provide admins with a dashboard to review reported community content. 
* **FR-07-02**: The system shall allow admins to remove content that violates community guidelines. 
* **FR-07-03**: The system shall allow admins to suspend or delete user accounts for abuse or policy violations. 
* **FR-07-04**: The system shall allow administrators to use application features for testing and monitoring purposes. 
## 4.0 User Interfaces 
The following conventions define consistent interface behavior and layout across the entire system. 
1. **Top Navigation (authenticated pages)**: Dashboard, History, Profile, Log out. 
2. **Layout**: Responsive web layout (desktop + mobile). Desktop uses a centered content container with a top nav; mobile uses a hamburger menu and stacked cards. 
3. **System Messages**: Use inline validation messages near fields + toast notifications for success/failure. 
4. **Session Persistence Indicator (where relevant)**: Small status label (e.g., “Saved”, “Syncing…”, “Offline mode”). 
5. **Accessibility**: All fields have labels, keyboard navigation, and visible focus states. 
 
### 4.1 Screen A: Login / Sign Up 
**Purpose**: Allow users to authenticate (login) or create a new account (sign up). Provide password reset entry point. 

**Layout**: 
1. Header: App name/logo + optional tagline (“Practice interviews with AI feedback”). 
2. Two-tab card or two buttons switching views: Log In \| Sign Up. 
3. Form area + primary CTA button. 
4. Footer: links (Privacy, Terms). 

**Components**: 
_Log In mode_ 
1. Email input (required) 
2. Password input (required, masked) 
3. “Remember me” checkbox (optional) 
4. Link: “Forgot password?” 
5. Button: “Log In” 
6. Secondary link: “Don’t have an account? Sign up” 
 
_Sign Up mode_ 
1. Full name (optional) 
2. Email input (required) 
3. Password input (required) 
4. Confirm password (required) 
5. Checkbox: “I agree to Terms/Privacy” 
6. Button: “Sign Up” 
7. Info message: “Verification email sent after sign up.” 

**Key states**: 
If the user enters an invalid email format, an inline validation error is displayed directly beneath the email field. If the password is incorrect, a banner message appears stating “Invalid credentials.” The forgot password feature is provided through a modal or dedicated page that includes an email input field and a “Send reset link” button. After submission, a confirmation message is displayed stating, “If an account exists, you’ll receive an email.” 
  
### 4.2 Screen B: Dashboard 
**Purpose**: Landing page after login; shows quick actions, profile completeness, and recent sessions. 

**Layout**: 
1. Top Nav bar 
2. Main area split into: 
   a. Left: Quick actions + “Resume/JD status” 
   b. Right: Recent sessions card list 

**Components**: 
1. Quick Actions buttons: 
   a. “New Interview” (primary) 
   b. “Upload/Update Resume” 
   c. “Add Job Description” 
2. Status cards: 
   a. Resume: Uploaded / Missing 
   b. Job Description: Selected / None 
3. Recent Sessions list (each row/card shows): 
   a. Date/time 
   b. Interview type (Behavioral/Technical/Mixed) 
   c. Score (overall) 
   d. Button/link: “View summary” 
4. Optional “Progress snapshot” mini-card: 
   a. Score trend sparkline (placeholder ok) or “Last 7 days average” 

**Key states**: 
1. No resume uploaded → show warning badge + call-to-action “Upload Resume” 
2. No sessions yet → empty state illustration + “Start your first interview” 
  
### 4.3 Screen C: New Interview Setup 
**Purpose**: Let users configure an interview session before starting. 

**Layout**: 
1. Title: “New Interview Setup” 
2. Stepper or sections: 
   a. Context 
   b. Interview Settings 
   c. Start 

**Components**: 
_Context section_ 
1. Resume selector dropdown (default: Current resume) 
2. Job description selector dropdown (optional) 
3. Optional: Role/industry selector (from FR-04-05) 
   a. Dropdown: Industry 
   b. Dropdown: Role title 
 
_Interview Settings_ 
1. Interview type radio: Behavioral / Technical / Mixed 
2. Difficulty dropdown: Easy / Medium / Hard 
3. Number of questions (slider or numeric input) 
4. Optional toggles: 
   a. “Enable follow-up questions” (on by default) 
   b. “Time limit per question” (optional) 

_Start_ 
1. Button: “Start Interview” 
2. Small note: “You can pause and resume later.” 

**Key states**: 
1. If no resume uploaded: show “Upload resume” option OR “Proceed without resume” 
2. Invalid question count: inline message 
  
### 4.4 Screen D: Interview Session 
**Purpose**: Conduct the interview: show question, collect answer, submit, show feedback, allow pause/end. 

**Layout**: 
Two-column layout: 
1. Left (main): Question + answer input + controls 
2. Right (side panel): Feedback (appears after submit), rubric scores, tips 

**Components**: 
1. Header bar: 
   a. Session title: “Mock Interview: Mixed” 
   b. Progress: “Q3/10” 
   c. Timer (optional) 
2. Question card: 
   a. Question text 
   b. Optional: “Ask for clarification” / “Repeat question” buttons 
3. Answer input: 
   a. Large multiline text area 
   b. Optional mic icon (audio-to-text placeholder) 
4. Controls: 
   a. Submit Answer (primary) 
   b. Pause 
   c. End Session (danger) 
5. Feedback panel (shown after submit): 
   a. Score (e.g., 7/10) 
   b. Strengths bullet list 
   c. Improvements bullet list 
   d. Missed keywords/topics (optional) 
   e. Button: “Show ideal outline” (ties to FR-05-04) 

**Key states**: 
1. Before submit: feedback panel hidden / placeholder “Submit to get feedback” 
2. AI error: show “Feedback unavailable – retry” button 
3. Pause: modal confirming pause + return to dashboard/history 
  
### 4.5 Screen E: Session Summary 
**Purpose**: Display the final interview results and allow the user to review the full transcript and related insights. 

**Layout**: 
A top summary card presents the overall performance at a glance, including score, strengths, and key improvement areas. Below the summary, content is organized into tabs or clearly separated sections: 
1. Summary 
2. Transcript 
3. Analytics (optional placeholder for future expansion) 

**Components**: 
_Summary Card_: 
1. Overall Score displayed prominently (e.g., 74/100) 
2. Strengths listed as three concise bullet points 
3. Improvements listed as three concise bullet points 

_Action Buttons_: 
1. View Full Transcript 
2. Share Anonymized (secondary action) 
3. Start Another Interview (optional primary continuation action) 

_Transcript Section_: 
1. Collapsible list of questions 
2. Each entry includes the user’s answer and a short feedback snippet 
3. Expandable view for full response and detailed feedback 

**Key States**: 
When “Share Anonymized” is selected, a modal opens with the following flow: 
1. Select excerpt(s) from the transcript 
2. Preview anonymized content 
3. Confirm Share or Cancel 

  
## 5.0 Software Interfaces 
The system integrates with several external and internal software interfaces. An AI or LLM API is used to generate interview questions, provide follow-up prompts, and evaluate user responses with structured feedback. A database service stores user accounts, resume and job description metadata, interview session transcripts, scores, and community posts. An email service is used to send account verification and password reset messages. In addition, an optional resume parsing component may be used to extract structured information such as skills, education, and work experience from uploaded documents. 

## 6.0 Communication Interfaces 
All client-server and third-party integrations shall use HTTPS/TLS. If real-time updates are implemented (e.g., streaming AI feedback), the system may use WebSockets or Server-Sent Events (SSE) over HTTPS. 

## 7.0 Non-Functional Requirements 
 
The following non-functional requirements represent target goals and design objectives based on current assumptions and early-stage planning. Exact performance, security, and reliability metrics may be refined as the system design and implementation progress. As such, these requirements are subject to change during later development phases and should be interpreted as guiding constraints rather than guaranteed outcomes. 
 
| Category | ID | Requirement |
| :--- | :--- | :--- |
| **Performance** | NFR-01 | The system shall respond to user inputs in a reasonable timeframe to maintain flow. |
| | NFR-02 | The system shall provide AI-generated feedback in a timely manner to maintain a natural interview flow. |
| **Security & Privacy** | NFR-03 | The system shall ensure that sensitive data (resumes, transcripts) is accessible only to the user who uploaded or created it. |
| | NFR-04 | The system will ensure that data is transmitted securely. |
| | NFR-05 | The system shall log security-relevant events (login, password reset) while not storing plaintext passwords or API secrets. |
| | NFR-06 | The system shall support account deletion, removing or anonymizing stored user content upon request within 30 days. |
| **Usability** | NFR-07 | A first-time user shall be able to start a mock interview within 5 minutes without external training. |
| | NFR-08 | The UI shall provide clear progress indicators (question count, time, and session status) during interviews. |
| **Reliability & Availability** | NFR-09 | The system shall preserve user session data even if the user refreshes the browser or loses connection temporarily (where feasible), allowing the session to be resumed. |
| | NFR-10 | The system shall be accessible to users during normal operating hours, barring external service outages. |
| **Maintainability** | NFR-11 | The system shall separate UI, business logic, and data access layers to support unit testing and modular changes. |
| | NFR-12 | The system shall provide automated tests for core features (authentication, session creation, persistence, and feedback display). |
| **Accessibility** | NFR-13 | The interface shall be clear and readable for all types of users. |
