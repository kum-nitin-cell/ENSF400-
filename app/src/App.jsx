import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import InterviewSetupPage from './pages/InterviewSetupPage';
import InterviewSessionPage from './pages/InterviewSessionPage';
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';
import SessionSummaryPage from './pages/SessionSummaryPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><DashboardPage /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/setup" element={
             <ProtectedRoute>
                <InterviewSetupPage />
             </ProtectedRoute>
          }/>
          
          <Route path="/session/:id" element={
             <ProtectedRoute>
                <div className="p-8">Session</div>
             </ProtectedRoute>
          }/>

          <Route path="/summary/:id" element={
             <ProtectedRoute>
                <div className="p-8">Summary</div>
             </ProtectedRoute>
          }/>

          <Route path="/profile" element={
             <ProtectedRoute>
                <ProfilePage />
             </ProtectedRoute>
          }/>

          <Route path="/history" element={
             <ProtectedRoute>
                <HistoryPage />
             </ProtectedRoute>
          }/>

          {/* Default redirect to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
