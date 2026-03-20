import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getGeminiModel, getGeminiFlashModel } from '../lib/gemini';

export default function InterviewSessionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [sessionData, setSessionData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [questions, setQuestions] = useState([]);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [loadingContext, setLoadingContext] = useState(true);
  
  const [isGeneratingNext, setIsGeneratingNext] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadSession();
  }, [id]);

  useEffect(() => {
    // If we loaded context AND there are no questions, generate the first one!
    if (!loadingContext && sessionData && questions.length === 0) {
       generateFirstQuestion();
    }
  }, [loadingContext, sessionData, questions.length]);

  async function loadSession() {
    try {
      // 1. Load session config
      const { data: session, error: sessErr } = await supabase
        .from('interview_sessions')
        .select('*')
        .eq('id', id)
        .single();
      
      if (sessErr) throw sessErr;
      
      // 2. Load context profile
      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('resume_text, job_description')
        .eq('id', session.user_id)
        .single();
        
      if (profErr) throw profErr;

      // 3. Load existing questions
      const { data: existingQ, error: qErr } = await supabase
        .from('session_questions')
        .select('*')
        .eq('session_id', id)
        .order('question_number', { ascending: true });
        
      if (qErr) throw qErr;

      setSessionData(session);
      setProfile(prof);
      setQuestions(existingQ || []);
      
      // Auto-advance to the first unanswered question
      const unansweredIdx = existingQ.findIndex(q => !q.user_answer);
      if (unansweredIdx !== -1) {
          setCurrentQuestionIndex(unansweredIdx);
      } else if (existingQ.length > 0) {
          // All are answered, either generate next or finish
          if (existingQ.length < session.num_questions) {
              setCurrentQuestionIndex(existingQ.length);
          } else {
              setCurrentQuestionIndex(existingQ.length - 1); // Stay on last
              if (session.status !== 'completed') {
                  completeInterview(session.id, existingQ);
              }
          }
      }

    } catch (err) {
      setError("Failed to load session details.");
      console.error(err);
    } finally {
      setLoadingContext(false);
    }
  }

  const completeInterview = async (sessionId, qs) => {
     try {
         // Calculate average score
         let totalScore = 0;
         let count = 0;
         qs.forEach(q => {
             if (q.score !== null && q.score !== undefined) {
                 totalScore += q.score;
                 count++;
             }
         });
         const overall = count > 0 ? Math.round((totalScore / count) * 10) : 0; // out of 100

         await supabase.from('interview_sessions').update({
             status: 'completed',
             overall_score: overall,
             completed_at: new Date().toISOString()
         }).eq('id', sessionId);
         
         navigate(`/summary/${sessionId}`);
     } catch (err) {
         console.error("Failed to complete:", err);
     }
  };

  const getContextPromptString = () => {
      let prompt = `You are an expert technical interviewer conducting a ${sessionData.interview_type} interview for a candidate. 
                    Difficulty level: ${sessionData.difficulty}. `;
      if (sessionData.role_title) prompt += `Target Role: ${sessionData.role_title}. `;
      if (sessionData.industry) prompt += `Industry: ${sessionData.industry}. `;
      if (profile.job_description) prompt += `\nJob Description Context:\n${profile.job_description.substring(0, 1500)}`;
      if (profile.resume_text) prompt += `\nCandidate Resume Context:\n${profile.resume_text.substring(0, 2000)}`;
      return prompt;
  };

  const generateFirstQuestion = async () => {
     setIsGeneratingNext(true);
     setError('');
     try {
         const model = getGeminiFlashModel();
         let prompt = getContextPromptString();
         prompt += "\n\nBased on this context, generate the very first interview question you would ask the candidate to kick off the interview. Return ONLY the question text, no surrounding formatting.";
         
         const result = await model.generateContent(prompt);
         const text = result.response.text().trim();
         
         // Save to DB
         const { data, error } = await supabase.from('session_questions').insert({
             session_id: id,
             question_number: 1,
             question_text: text
         }).select().single();
         
         if (error) throw error;
         setQuestions([data]);
         setCurrentQuestionIndex(0);
     } catch (err) {
         setError("Failed to generate question automatically. Please try refreshing.");
         console.error(err);
     } finally {
         setIsGeneratingNext(false);
     }
  };

  const generateNextQuestion = async (previousQuestions) => {
     if (previousQuestions.length >= sessionData.num_questions) {
         await completeInterview(sessionData.id, previousQuestions);
         return;
     }

     setIsGeneratingNext(true);
     try {
         const model = getGeminiFlashModel();
         let prompt = getContextPromptString();
         prompt += "\n\nHere is the transcript of the interview so far:\n";
         previousQuestions.forEach(q => {
              prompt += `Interviewer: ${q.question_text}\n`;
              prompt += `Candidate: ${q.user_answer}\n`;
         });
         prompt += `\nBased on the transcript, generate the next logical interview question (${previousQuestions.length + 1} of ${sessionData.num_questions}). `;
         if (sessionData.follow_up_enabled && Math.random() > 0.4) {
             prompt += "Make it a contextual follow-up diving deeper into their last answer if appropriate. ";
         }
         prompt += "Return ONLY the question text, no conversational filler or formatting.";

         const result = await model.generateContent(prompt);
         const text = result.response.text().trim();

         const { data, error } = await supabase.from('session_questions').insert({
             session_id: id,
             question_number: previousQuestions.length + 1,
             question_text: text
         }).select().single();
         
         if (error) throw error;
         setQuestions(prev => [...prev, data]);
         setCurrentQuestionIndex(previousQuestions.length);
     } catch (err) {
         setError("Failed to generate the next question.");
         console.error(err);
     } finally {
         setIsGeneratingNext(false);
         setUserAnswer('');
     }
  };

  const handleAnswerSubmit = async () => {
      if (!userAnswer.trim()) return;
      setIsEvaluating(true);
      setError('');
      
      const currentQ = questions[currentQuestionIndex];
      
      try {
          const model = getGeminiModel();
          const prompt = `
          Evaluate the following interview answer.
          Question: ${currentQ.question_text}
          Candidate Answer: ${userAnswer}
          
          Respond ONLY with a valid JSON object matching exactly this structure, no markdown fences entirely:
          {
            "score": [number from 1 to 10],
            "strengths": ["string", "string"],
            "improvements": ["string", "string"],
            "idealOutline": "string"
          }`;

          const result = await model.generateContent(prompt);
          let responseText = result.response.text().trim();
          
          // Clean possible markdown fences
          if (responseText.startsWith("```json")) responseText = responseText.substring(7);
          if (responseText.startsWith("```")) responseText = responseText.substring(3);
          if (responseText.endsWith("```")) responseText = responseText.substring(0, responseText.length - 3);
          
          const evaluation = JSON.parse(responseText.trim());

          // Update question in DB
          const { data, error } = await supabase.from('session_questions').update({
              user_answer: userAnswer,
              score: evaluation.score || 5,
              feedback_strengths: evaluation.strengths || [],
              feedback_improvements: evaluation.improvements || [],
              feedback_ideal: evaluation.idealOutline || "",
              answered_at: new Date().toISOString()
          }).eq('id', currentQ.id).select().single();

          if (error) throw error;
          
          const updatedQuestions = [...questions];
          updatedQuestions[currentQuestionIndex] = data;
          setQuestions(updatedQuestions);
          
      } catch (err) {
          setError("Evaluation failed. The AI response might have been malformed. Please try again.");
          console.error(err);
      } finally {
          setIsEvaluating(false);
      }
  };

  if (loadingContext || !sessionData) return <div className="p-8 center text-muted">Loading session details...</div>;

  const currentQ = questions[currentQuestionIndex];
  const isAnswered = currentQ && currentQ.user_answer;
  const isComplete = sessionData.status === 'completed';

  return (
    <div className="session-page" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      
      <div className="dashboard-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>Mock Interview: {sessionData.interview_type.charAt(0).toUpperCase() + sessionData.interview_type.slice(1)}</h2>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                Difficulty: {sessionData.difficulty} | Question {currentQuestionIndex + 1} of {sessionData.num_questions}
            </p>
          </div>
          <div className="controls flex gap-2">
             {!isComplete && (
                <button className="btn secondary" onClick={() => navigate('/dashboard')}>Pause & Exit</button>
             )}
          </div>
      </div>

      {error && <div className="alert error mb-4">{error}</div>}

      <div className="dashboard-grid" style={{ flex: 1, minHeight: 0 }}>
         {/* Main Question Area */}
         <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {isGeneratingNext ? (
               <div className="flex-1 center" style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                  <div className="spinner mb-4" style={{ animation: 'spin 1s linear infinite' }}>Generating question...</div>
               </div>
            ) : currentQ ? (
                <>
                  <div className="question-bubble mb-4" style={{ fontSize: '1.25rem', fontWeight: '500' }}>
                      <span className="text-primary mr-2" style={{ color: 'var(--primary)' }}>Q:</span>
                      {currentQ.question_text}
                  </div>
                  
                  <div className="form-group flex-1" style={{ display: 'flex', flexDirection: 'column' }}>
                      <textarea 
                         value={isAnswered ? currentQ.user_answer : userAnswer} 
                         onChange={e => setUserAnswer(e.target.value)}
                         disabled={isAnswered || isEvaluating}
                         placeholder="Type your answer here as if you are speaking..."
                         style={{ flex: 1, resize: 'none' }}
                      />
                  </div>
                  
                  <div className="mt-4" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                     {!isAnswered ? (
                        <button 
                           className="btn primary" 
                           onClick={handleAnswerSubmit} 
                           disabled={isEvaluating || userAnswer.trim() === ''}
                        >
                           {isEvaluating ? 'Evaluating...' : 'Submit Answer'}
                        </button>
                     ) : (
                        <button 
                           className="btn primary" 
                           onClick={() => generateNextQuestion(questions)} 
                           disabled={isGeneratingNext}
                        >
                           {currentQuestionIndex + 1 >= sessionData.num_questions ? 'Finish Interview' : 'Next Question'}
                        </button>
                     )}
                  </div>
                </>
            ) : null}

         </div>

         {/* Feedback Panel */}
         <div className="card" style={{ overflowY: 'auto' }}>
            <h3 className="card-title">Real-time Feedback</h3>
            
            {!isAnswered ? (
                <div className="empty-state text-center text-muted mt-8">
                   <p>Submit your answer to see AI feedback here.</p>
                </div>
            ) : (
                <div className="feedback-content">
                    <div className="score-badge mb-4" style={{ display: 'inline-block', fontSize: '1.25rem', backgroundColor: 'var(--bg-color)', padding: '0.5rem 1rem' }}>
                       Score: <strong>{currentQ.score}/10</strong>
                    </div>

                    {currentQ.feedback_strengths && currentQ.feedback_strengths.length > 0 && (
                        <div className="mb-4">
                           <strong style={{ color: 'var(--success)' }}>Strengths</strong>
                           <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                               {currentQ.feedback_strengths.map((s, i) => <li key={i}>{s}</li>)}
                           </ul>
                        </div>
                    )}

                    {currentQ.feedback_improvements && currentQ.feedback_improvements.length > 0 && (
                        <div className="mb-4">
                           <strong style={{ color: 'var(--error)' }}>Areas to Improve</strong>
                           <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                               {currentQ.feedback_improvements.map((s, i) => <li key={i}>{s}</li>)}
                           </ul>
                        </div>
                    )}

                    {currentQ.feedback_ideal && (
                       <div className="mt-4 p-4" style={{ backgroundColor: '#f8fafc', borderRadius: '8px', fontSize: '0.875rem' }}>
                           <strong>Ideal Answer Outline:</strong>
                           <p className="mt-2 text-muted">{currentQ.feedback_ideal}</p>
                       </div>
                    )}
                </div>
            )}
         </div>
      </div>
    </div>
  );
}
