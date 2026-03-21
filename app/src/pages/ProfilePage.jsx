import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  const [resumeText, setResumeText] = useState('');
  const [resumeFilename, setResumeFilename] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    loadProfile();
  }, [user]);

  async function loadProfile() {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setProfile(data);
        setResumeText(data.resume_text || '');
        setResumeFilename(data.resume_filename || '');
        setJobDescription(data.job_description || '');
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  }

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      showMessage('Only PDF files are currently supported for auto-parsing.', 'error');
      return;
    }

    setSaving(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;

      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(item => item.str).join(' ') + '\n';
      }

      setResumeText(text);
      setResumeFilename(file.name);
      showMessage('PDF extracted successfully. Remember to save your profile.');
    } catch (err) {
      console.error(err);
      showMessage('Failed to parse PDF. Please paste your resume text manually.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const updates = {
        id: user.id,
        email: user.email, // Prevents not-null constraint error on new insert
        full_name: profile?.full_name || user?.user_metadata?.full_name || null,
        resume_text: resumeText,
        resume_filename: resumeFilename,
        job_description: jobDescription,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('profiles')
        .upsert(updates);

      if (error) throw error;
      showMessage('Profile saved successfully!');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 center text-muted">Loading profile...</div>;

  return (
    <div className="profile-page fade-in">
      <div className="dashboard-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Manage Profile</h2>
          <button className="btn secondary" onClick={() => navigate('/dashboard')}>
             &larr; Back to Dashboard
          </button>
      </div>
      <p className="text-muted mb-4">
        Upload your resume and a target job description to give the AI context for your mock interviews.
      </p>

      {message.text && (
        <div className={`alert ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Resume Section */}
        <div className="card">
          <h3 className="card-title">Your Resume</h3>

          <div className="mb-4">
            <label className="btn secondary block center" style={{ cursor: 'pointer' }}>
              {saving ? 'Processing...' : 'Upload PDF Resume'}
              <input
                type="file"
                accept=".pdf"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
                disabled={saving}
              />
            </label>
            {resumeFilename && (
              <div className="text-muted center mt-4" style={{ fontSize: '0.875rem' }}>
                Current file: <strong>{resumeFilename}</strong>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Or paste your resume text manually:</label>
            <textarea
              rows="12"
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                setResumeFilename('');
              }}
              placeholder="Paste your full resume text here..."
            ></textarea>
          </div>
        </div>

        {/* Job Description Section */}
        <div className="card">
          <h3 className="card-title">Target Job Description</h3>
          <p className="text-muted mb-4" style={{ fontSize: '0.875rem' }}>
            Paste a specific job description you want to practice for. This is optional, but helps the AI generate highly relevant questions.
          </p>
          <div className="form-group">
            <textarea
              rows="18"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job requirements and responsibilities here..."
            ></textarea>
          </div>
        </div>
      </div>

      <div className="mt-4 flex" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          className="btn primary"
          onClick={saveProfile}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>
    </div>
  );
}
