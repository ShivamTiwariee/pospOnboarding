import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExamQuestionsApi, submitExamApi, getAssessmentHistoryApi } from '../../services/api';
import { FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

export const ExamCenter = () => {
  const navigate = useNavigate();
  const [alreadyPassed, setAlreadyPassed] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [timeLeft, setTimeLeft] = useState(2400); // 40 minutes in seconds
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [viewMode, setViewMode] = useState('both'); // 'text', 'video', 'both'

  useEffect(() => {
    getAssessmentHistoryApi()
      .then(res => {
        const hasPassed = res.data && res.data.some(attempt => attempt.passed);
        if (hasPassed) {
          setAlreadyPassed(true);
        }
      })
      .catch(err => console.error('Failed to load assessment history:', err));
  }, []);

  useEffect(() => {
    setViewMode('both');
  }, [currentIndex]);

  useEffect(() => {
    let timer;
    if (examStarted && timeLeft > 0 && !result) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && examStarted && !result) {
      handleSubmitExam();
    }
    return () => clearInterval(timer);
  }, [examStarted, timeLeft, result]);

  const handleStartExam = () => {
    getExamQuestionsApi()
      .then(res => {
        setQuestions(res.data);
        setExamStarted(true);
        setTimeLeft(2400);
      })
      .catch(err => {
        const message = err.response?.data?.message || 'Assessment eligibility not met.';
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Exam Blocked',
            text: message,
            confirmButtonColor: '#d33'
          });
        } else {
          setErr(message);
        }
      });
  };

  const handleSelectOption = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmitExam = () => {
    const formattedAnswers = Object.keys(answers).map(qid => ({
      questionId: parseInt(qid, 10),
      selectedOption: answers[qid]
    }));
    
    submitExamApi({ answers: formattedAnswers })
      .then(res => setResult(res.data.attempt))
      .catch(err => console.error(err));
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  if (result) {
    return (
      <div className="card shadow border-0 p-5 bg-white text-center" style={{ maxWidth: '600px', margin: '2rem auto' }}>
        {result.passed ? <FaCheckCircle className="text-success fs-1 mb-3" /> : <FaTimesCircle className="text-danger fs-1 mb-3" />}
        <h4 className="fw-bold mb-2">{result.passed ? 'Assessment Passed!' : 'Assessment Failed'}</h4>
        <p className="text-muted small">Score: {result.score} | Correct: {result.correctAnswers} | Incorrect: {result.incorrectAnswers}</p>
        <button className="btn btn-primary btn-sm mt-3" onClick={() => { setExamStarted(false); setResult(null); }}>Done</button>
      </div>
    );
  }

  return (
    <div className="w-100 mt-2">
      <h3 className="fw-bold mb-1 text-dark font-heading">Assessment Center</h3>
      <p className="text-muted small">Complete the 30 questions MCQ exam under 40 minutes to earn your certificate.</p>
      {err && <div className="alert alert-danger py-2 small">{err}</div>}

      {!examStarted ? (
        alreadyPassed ? (
          <div className="card shadow-sm border-0 p-5 bg-white text-center mt-4" style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <FaCheckCircle className="text-success fs-1 mb-3" />
            <h4 className="fw-bold mb-2 text-dark font-heading">Assessment Completed!</h4>
            <p className="text-muted small mb-4">You have already completed and passed this exam successfully.</p>
            <button 
              className="btn btn-success text-white fw-bold px-4 py-2 small" 
              onClick={() => navigate('/posp/certificate')}
            >
              View / Download Certificate
            </button>
          </div>
        ) : (
          <div className="card shadow-sm border-0 p-5 bg-white text-center mt-4">
            <h5>Ready to begin the MCQ Exam?</h5>
            <p className="text-muted small mb-4">Make sure you have a stable connection. The exam cannot be paused once started.</p>
            <button className="btn btn-primary btn-animate px-4 py-2 text-white fw-bold" onClick={handleStartExam}>Start Exam Now</button>
          </div>
        )
      ) : (
        <div className="card shadow-sm border-0 p-4 bg-white mt-3">
          <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
            <span className="small fw-semibold">Question {currentIndex + 1} of {questions.length}</span>
            <span className="badge bg-dark fs-6 d-flex align-items-center gap-2"><FaClock /> {formatTime(timeLeft)}</span>
          </div>

          {questions.length > 0 && (
            <div>
              {questions[currentIndex].videoUrl && (
                <div className="d-flex gap-2 mb-3 bg-light p-2 rounded align-items-center">
                  <span className="small text-secondary fw-semibold">View Mode:</span>
                  <div className="btn-group btn-group-sm" role="group">
                    <button type="button" className={`btn btn-outline-primary fw-semibold ${viewMode === 'text' ? 'active text-white' : ''}`} onClick={() => setViewMode('text')}>Text Only</button>
                    <button type="button" className={`btn btn-outline-primary fw-semibold ${viewMode === 'video' ? 'active text-white' : ''}`} onClick={() => setViewMode('video')}>Video Only</button>
                    <button type="button" className={`btn btn-outline-primary fw-semibold ${viewMode === 'both' ? 'active text-white' : ''}`} onClick={() => setViewMode('both')}>Show Both</button>
                  </div>
                </div>
              )}

              {questions[currentIndex].videoUrl && (viewMode === 'video' || viewMode === 'both') && (() => {
                const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
                const videoUrl = questions[currentIndex].videoUrl.startsWith('http')
                  ? questions[currentIndex].videoUrl
                  : `${getBackendUrl()}${questions[currentIndex].videoUrl}`;
                
                return (
                  <div className="ratio ratio-16x9 mb-3 bg-dark rounded overflow-hidden shadow-sm" style={{ maxWidth: '520px' }}>
                    <video src={videoUrl} controls preload="auto" playsInline style={{ width: '100%', height: '100%' }} />
                  </div>
                );
              })()}

              {(viewMode === 'text' || viewMode === 'both') && (
                <p className="fw-semibold fs-5 text-dark mb-4" style={{ whiteSpace: 'pre-wrap' }}>{questions[currentIndex].questionText}</p>
              )}

              <div className="d-flex flex-column gap-3 mb-4">
                {['A', 'B', 'C', 'D'].map(opt => {
                  const label = questions[currentIndex][`option${opt}`];
                  const qId = questions[currentIndex].id;
                  const isChecked = answers[qId] === opt;
                  return (
                    <div key={opt} className={`p-3 border rounded cursor-pointer ${isChecked ? 'border-primary bg-primary-subtle fw-semibold' : 'bg-light'}`} onClick={() => handleSelectOption(qId, opt)}>
                      <span className="fw-bold me-3 text-primary">{opt}.</span> {label}
                    </div>
                  );
                })}
              </div>

              <div className="d-flex justify-content-between pt-3 border-top">
                <button className="btn btn-secondary small" disabled={currentIndex === 0} onClick={() => setCurrentIndex(currentIndex - 1)}>Previous</button>
                {currentIndex < questions.length - 1 ? (
                  <button className="btn btn-primary text-white small" onClick={() => setCurrentIndex(currentIndex + 1)}>Next</button>
                ) : (
                  <button className="btn btn-success text-white small" onClick={handleSubmitExam}>Submit Exam</button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExamCenter;
