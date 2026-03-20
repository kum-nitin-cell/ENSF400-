import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (profileError && profileError.code !== 'PGRST116') throw profileError;
        setProfile(profileData);

        // Fetch recent sessions
        const { data: sessionsData, error: sessionsError } = await supabase
          .from('interview_sessions')
          .select('id, interview_type, overall_score, created_at, status')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (sessionsError) throw sessionsError;
        setRecentSessions(sessionsData || []);

      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      loadDashboardData();
    }
  }, [user]);

  if (loading) return <div className="p-8 center text-muted">Loading dashboard...</div>;

  const hasResume = !!profile?.resume_text;
  const hasJd = !!profile?.job_description;

  return (
    <div className="dashboard">
      <div className="dashboard-header mb-4">
        <h2>Welcome, {profile?.full_name || user?.email}</h2>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          {/* Quick Actions */}
          <div className="card mb-4">
             <h3 className="card-title">Quick Actions</h3>
             <div className="quick-actions">
                <Link to="/setup" className="btn primary">New Interview</Link>
                <Link to="/profile" className="btn secondary">Manage Profile</Link>
             </div>
          </div>

          {/* Profile Status */}
          <div className="card">
             <h3 className="card-title">Profile Status</h3>
             <div className="status-grid">
               <div className={`status-item ${hasResume ? 'complete' : 'incomplete'}`}>
                  <div className="status-icon">{hasResume ? '✓' : '!'}</div>
                  <div className="status-text">
                     <strong>Resume</strong>
                     <p>{hasResume ? 'Uploaded' : 'Missing - Needed for interviews'}</p>
                  </div>
               </div>
               
               <div className={`status-item ${hasJd ? 'complete' : 'incomplete'}`}>
                  <div className="status-icon">{hasJd ? '✓' : '!'}</div>
                  <div className="status-text">
                     <strong>Job Description</strong>
                     <p>{hasJd ? 'Saved' : 'Not provided - Optional'}</p>
                  </div>
               </div>
             </div>
          </div>
        </div>

        <div className="dashboard-sidebar">
           <div className="card h-full">
              <h3 className="card-title">Recent Sessions</h3>
              {recentSessions.length === 0 ? (
                 <div className="empty-state">
                    <p className="text-muted">No interviews yet.</p>
                    <Link to="/setup" className="btn primary mt-4">Start your first interview</Link>
                 </div>
              ) : (
                 <div className="session-list">
                    {recentSessions.map(session => (
                       <div key={session.id} className="session-item">
                           <div className="session-info">
                              <strong>{session.interview_type} Interview</strong>
                              <span className="session-date">{new Date(session.created_at).toLocaleDateString()}</span>
                           </div>
                           <div className="session-score">
                              {session.status === 'completed' 
                                 ? <span className="score-badge">{session.overall_score || 0}/10</span> 
                                 : <span className="status-badge">{session.status}</span>
                              }
                           </div>
                           <div className="session-action">
                              <Link to={`/summary/${session.id}`} className="link-button">View summary</Link>
                           </div>
                       </div>
                    ))}
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
