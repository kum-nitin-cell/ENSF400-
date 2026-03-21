# AI Mock Interview Platform 🤖

A full-stack, AI-powered platform designed to help students and job seekers prepare for professional interviews. This application simulates real-world interview scenarios by generating contextually relevant questions based on user-provided resumes and job descriptions, offering real-time feedback and scoring for each response.

---

## 🌟 Key Features

*   **Dynamic AI Questions:** Generates unique interview questions based on your specific Resume and target Job Role using Google Gemini 1.5.
*   **Multiple Interview Types:** Support for Technical, Behavioral, HR, and System Design rounds.
*   **Real-time Feedback:** Instantly receive scoring (1-10), strengths, and areas for improvement after every response.
*   **Question Bank:** Practice curated technical and behavioral questions from a pre-built library.
*   **Analytics Dashboard:** Track your history, average scores, and focus on your weakest skills.
*   **Minimalist Design:** A modern, flat UI with a clean Left-Sidebar navigation for an intuitive experience.

---

## 🛠️ Technical Stack

*   **Frontend:** React (Vite) + Vanilla CSS
*   **Backend/Auth:** Supabase (Postgres, Row-Level Security, Auth)
*   **AI Engine:** Google Gemini Pro 1.5 (via Google Generative AI SDK)
*   **Storage:** PDF parsing and local preference persistence

---

## 🚀 Getting Started

Follow these steps to set up the project on your local machine:

### 1. Prerequisites
*   [Node.js](https://nodejs.org/) (Compatible with v18+)
*   [Supabase Account](https://supabase.com/) (Free Tier)
*   [Google AI Studio API Key](https://aistudio.google.com/) (Free Tier)

### 2. Installation
1.  Clone or download the repository.
2.  Navigate to the project folder:
    ```bash
    cd "ENSF400-/app"
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```

### 3. Environment Configuration
Create a `.env` file in the root of the `/app` directory and add your secret keys:
```env
VITE_SUPABASE_URL=YOUR_SUPABASE_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_GEMINI_API_KEY=YOUR_GOOGLE_AI_API_KEY
```

### 4. Running the App
Start the development server:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## ✨ Project Structure

*   `/src/pages`: Main application screens (Dashboard, Interview Session, Question Bank, Analytics).
*   `/src/components`: Reusable UI elements (Navigation, Protective Routes).
*   `/src/lib`: Configuration files for Supabase and Gemini AI.
*   `/src/contexts`: Authentication state management.
