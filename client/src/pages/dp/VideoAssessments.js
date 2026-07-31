import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaClock, FaCheckCircle, FaTimesCircle, FaPlay, FaVideo, FaAward, FaInfoCircle } from 'react-icons/fa';

export const VideoAssessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const res = await API.get('/assessment/video-assessments');
      setAssessments(res.data || []);
    } catch (e) {
      console.error('Failed to load video assessments:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const handleSelectOption = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async () => {
    if (!activeAssessment) return;
    const formattedAnswers = Object.keys(answers).map(qid => ({
      questionId: parseInt(qid, 10),
      selectedOption: answers[qid]
    }));

    try {
      const res = await API.post(`/assessment/video-assessments/${activeAssessment.id}/submit`, {
        answers: formattedAnswers
      });
      setResult(res.data);
    } catch (err) {
      alert('Failed to submit assessment responses.');
    }
  };

  const handleCloseResult = () => {
    setResult(null);
    setAnswers({});
    setActiveAssessment(null);
    fetchAssessments();
  };

  if (activeAssessment) {
    const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
    const videoUrl = activeAssessment.videoPath.startsWith('http')
      ? activeAssessment.videoPath
      : `${getBackendUrl()}${activeAssessment.videoPath}`;

    if (result) {
      return (
        <div className="card shadow border-0 p-5 bg-white text-center m-auto mt-4" style={{ maxWidth: '600px' }}>
          {result.passed ? <FaCheckCircle className="text-success fs-1 mb-3" /> : <FaTimesCircle className="text-danger fs-1 mb-3" />}
          <h4 className="fw-bold mb-2">{result.passed ? 'Assessment Passed!' : 'Assessment Failed'}</h4>
          <div className="alert bg-light py-2 small border mb-3">
            <strong>Score Achieved:</strong> {result.score} / {result.totalMarks} Marks
            <br />
            <strong>Stats:</strong> {result.correctCount} Correct out of {result.totalQuestions} Questions
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleCloseResult}>Back to Assessments</button>
        </div>
      );
    }

    return (
      <div className="container-fluid p-0 mt-2">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0 text-dark">{activeAssessment.title}</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => setActiveAssessment(null)}>Back</button>
        </div>

        <div className="row">
          {/* Left Column: Video Player */}
          <div className="col-lg-6 mb-4">
            <div className="card shadow-sm border-0 p-3 bg-white">
              <h6 className="fw-bold mb-2 text-primary">🎥 Video Case Study: {activeAssessment.title}</h6>
              <div className="ratio ratio-16x9 bg-dark rounded overflow-hidden">
                <video src={videoUrl} controls preload="auto" playsInline style={{ width: '100%', height: '100%' }} />
              </div>
            </div>
          </div>

          {/* Right Column: Linked MCQ Questions */}
          <div className="col-lg-6 mb-4">
            <div className="card shadow-sm border-0 p-4 bg-white">
              <h6 className="fw-bold mb-3 border-bottom pb-2">Questions to Answer</h6>
              {!activeAssessment.questions || activeAssessment.questions.length === 0 ? (
                <p className="text-muted small">No questions associated with this video assessment.</p>
              ) : (
                <div className="d-flex flex-column gap-4" style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '5px' }}>
                  {activeAssessment.questions.map((q, idx) => (
                    <div key={q.id} className="border-bottom pb-3">
                      <p className="fw-semibold text-dark mb-3">Q{idx + 1}. {q.questionText}</p>
                      <div className="d-flex flex-column gap-2">
                        {['A', 'B', 'C', 'D'].map(opt => {
                          const label = q[`option${opt}`];
                          const isChecked = answers[q.id] === opt;
                          return (
                            <div 
                              key={opt} 
                              className={`p-2 border rounded cursor-pointer small ${isChecked ? 'border-primary bg-primary-subtle fw-semibold' : 'bg-light'}`} 
                              onClick={() => handleSelectOption(q.id, opt)}
                            >
                              <span className="fw-bold me-2 text-primary">{opt}.</span> {label}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <button className="btn btn-success w-100 fw-bold mt-2" onClick={handleSubmit}>Submit Video Assessment</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-100 mt-2">
      <h3 className="fw-bold mb-1 text-dark font-heading">Video MCQ assessments</h3>
      <p className="text-muted small">Watch the case studies videos and answer associated MCQs to test your understanding.</p>

      {loading ? (
        <div className="text-center p-5 text-muted">
          <div className="spinner-border text-primary mb-2" role="status"></div>
          <div>Loading assessments...</div>
        </div>
      ) : assessments.length === 0 ? (
        <div className="card shadow-sm border-0 p-5 bg-white text-center mt-4">
          <FaInfoCircle className="fs-3 text-muted mb-2" />
          <h5>No assessments uploaded yet</h5>
          <p className="text-muted small mb-0">Check back later once the administrator uploads video case studies.</p>
        </div>
      ) : (
        <div className="row mt-4">
          {assessments.map(ass => (
            <div key={ass.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100 shadow-sm border-0 bg-white" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <div className="p-4 d-flex flex-column h-100 justify-content-between">
                  <div>
                    <span className="badge bg-primary-subtle text-primary fw-bold mb-3 d-inline-flex align-items-center gap-1">
                      <FaAward /> Case Study
                    </span>
                    <h5 className="fw-bold text-dark mb-2">{ass.title}</h5>
                    <p className="text-muted small mb-4">{ass.questions?.length || 0} MCQ Questions associated</p>
                  </div>
                  <button className="btn btn-primary w-100 fw-bold d-flex align-items-center justify-content-center gap-2" onClick={() => { setActiveAssessment(ass); setAnswers({}); setResult(null); }}>
                    <FaPlay className="small" /> Start Assessment
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoAssessments;
