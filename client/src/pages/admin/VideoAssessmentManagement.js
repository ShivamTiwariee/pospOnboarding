import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaTrash, FaPlus, FaVideo, FaInfoCircle, FaTimes, FaPlay } from 'react-icons/fa';

export const VideoAssessmentManagement = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [title, setTitle] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(null);

  // Edit states
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const handleEditClick = (ass) => {
    setEditMode(true);
    setEditId(ass.id);
    setTitle(ass.title);
    setVideoFile(null);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditId(null);
    setTitle('');
    setVideoFile(null);
  };

  // New MCQ state
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctOption, setCorrectOption] = useState('A');
  const [marks, setMarks] = useState(1);

  const fetchAssessments = async () => {
    try {
      const res = await API.get('/assessment/video-assessments');
      setAssessments(res.data || []);
      if (selectedAssessment) {
        const updated = res.data.find(a => a.id === selectedAssessment.id);
        setSelectedAssessment(updated || null);
      }
    } catch (e) {
      console.error('Failed to load video assessments:', e);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    if (!title) return alert('Title is required!');
    if (!editMode && !videoFile) return alert('Video file is required!');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      if (videoFile) {
        formData.append('video', videoFile);
      }

      if (editMode) {
        await API.put(`/admin/video-assessments/${editId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Video assessment updated successfully.');
      } else {
        await API.post('/admin/video-assessments', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Video assessment created successfully.');
      }
      handleCancelEdit();
      fetchAssessments();
    } catch (err) {
      alert(err.response?.data?.message || 'Error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssessment = async (id) => {
    if (!window.confirm('Delete this assessment and all its questions?')) return;
    try {
      await API.delete(`/admin/video-assessments/${id}`);
      if (selectedAssessment?.id === id) setSelectedAssessment(null);
      fetchAssessments();
    } catch (err) {
      alert('Error deleting assessment.');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedAssessment) return;
    try {
      await API.post(`/admin/video-assessments/${selectedAssessment.id}/questions`, {
        questionText, optionA, optionB, optionC, optionD, correctOption, marks
      });
      setQuestionText('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectOption('A');
      setMarks(1);
      fetchAssessments();
      alert('MCQ Question added successfully.');
    } catch (err) {
      alert('Error adding question.');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    try {
      await API.delete(`/admin/video-assessments/questions/${qId}`);
      fetchAssessments();
    } catch (err) {
      alert('Error deleting question.');
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold font-heading text-dark m-0">Video MCQ Desk</h2>
          <span className="text-muted small">Create assessments with a central video and multiple associated MCQs.</span>
        </div>
      </div>

      <div className="row">
        {/* Left Side: Create & List Assessments */}
        <div className="col-lg-5 mb-4">
          <div className="card shadow-sm border p-4 bg-white mb-4">
              <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                <FaVideo className="text-primary" /> {editMode ? 'Edit Video Assessment' : 'Create Video Assessment'}
              </h6>
              <form onSubmit={handleCreateAssessment}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Assessment / Topic Title *</label>
                  <input type="text" className="form-control form-control-sm" placeholder="e.g. Chapter 1 Case Study" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary text-uppercase">
                    Upload Video File (MP4) {editMode ? '(Leave empty to keep current)' : '*'}
                  </label>
                  <input type="file" className="form-control form-control-sm" accept="video/mp4" onChange={e => setVideoFile(e.target.files[0])} required={!editMode} />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary btn-sm flex-grow-1 fw-bold" disabled={loading}>
                    {loading ? 'Saving...' : editMode ? 'Update Assessment' : 'Create Assessment'}
                  </button>
                  {editMode && (
                    <button type="button" className="btn btn-secondary btn-sm fw-bold" onClick={handleCancelEdit}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
          </div>

          <div className="card shadow-sm border p-4 bg-white">
            <h6 className="fw-bold mb-3 text-dark">Active Video MCQ Chapters</h6>
            {assessments.length === 0 ? (
              <div className="text-muted text-center py-4 small"><FaInfoCircle /> No assessments found.</div>
            ) : (
              <div className="d-flex flex-column border rounded overflow-hidden">
                {assessments.map(ass => (
                  <div 
                    key={ass.id} 
                    onClick={() => setSelectedAssessment(ass)}
                    className="d-flex align-items-center justify-content-between p-3 border-bottom cursor-pointer text-start"
                    style={{
                      backgroundColor: selectedAssessment?.id === ass.id ? '#f0f7ff' : '#ffffff',
                      borderLeft: selectedAssessment?.id === ass.id ? '4px solid #0d6efd' : '4px solid transparent',
                      transition: 'all 0.2s ease',
                      cursor: 'pointer'
                    }}
                  >
                    <div>
                      <span className="fw-bold text-dark d-block mb-1">{ass.title}</span>
                      <span className="badge bg-secondary text-white small fw-bold">{ass.questions?.length || 0} MCQs</span>
                    </div>
                    <div className="d-flex gap-3 align-items-center">
                      <button 
                        type="button" 
                        className="btn btn-link btn-sm text-warning p-0 text-decoration-none fw-bold"
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleEditClick(ass); 
                        }}
                      >
                        ✍️ Edit
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-link btn-sm text-primary p-0 text-decoration-none fw-bold"
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          const getBackendUrl = () => API.defaults.baseURL.replace('/api', ''); 
                          setPreviewVideoUrl(ass.videoPath.startsWith('http') ? ass.videoPath : `${getBackendUrl()}${ass.videoPath}`); 
                        }}
                      >
                        🎥 Preview
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-link btn-sm text-danger p-0" 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleDeleteAssessment(ass.id); 
                        }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Questions Manager for selected Assessment */}
        <div className="col-lg-7 mb-4">
          {selectedAssessment ? (
            <div>
              <div className="card shadow-sm border p-4 bg-white mb-4">
                <h6 className="fw-bold mb-3 text-dark">Add MCQ Question to: <span className="text-primary">{selectedAssessment.title}</span></h6>
                <form onSubmit={handleAddQuestion}>
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-secondary text-uppercase">Question Text *</label>
                    <textarea className="form-control form-control-sm" rows="2" placeholder="Enter question description..." value={questionText} onChange={e => setQuestionText(e.target.value)} required />
                  </div>
                  <div className="row mb-3">
                    <div className="col-6"><label className="form-label small fw-semibold text-secondary">Option A *</label><input type="text" className="form-control form-control-sm" value={optionA} onChange={e => setOptionA(e.target.value)} required /></div>
                    <div className="col-6"><label className="form-label small fw-semibold text-secondary">Option B *</label><input type="text" className="form-control form-control-sm" value={optionB} onChange={e => setOptionB(e.target.value)} required /></div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-6"><label className="form-label small fw-semibold text-secondary">Option C *</label><input type="text" className="form-control form-control-sm" value={optionC} onChange={e => setOptionC(e.target.value)} required /></div>
                    <div className="col-6"><label className="form-label small fw-semibold text-secondary">Option D *</label><input type="text" className="form-control form-control-sm" value={optionD} onChange={e => setOptionD(e.target.value)} required /></div>
                  </div>
                  <div className="row mb-3 align-items-end">
                    <div className="col-6">
                      <label className="form-label small fw-bold text-secondary text-uppercase">Correct Key *</label>
                      <select className="form-select form-select-sm" value={correctOption} onChange={e => setCorrectOption(e.target.value)}>
                        <option value="A">Option A</option><option value="B">Option B</option><option value="C">Option C</option><option value="D">Option D</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <button type="submit" className="btn btn-success btn-sm w-100 fw-bold d-flex align-items-center justify-content-center gap-1"><FaPlus /> Add Question</button>
                    </div>
                  </div>
                </form>
              </div>

              <div className="card shadow-sm border p-4 bg-white">
                <h6 className="fw-bold mb-3 text-dark">Currently Linked Questions</h6>
                {!selectedAssessment.questions || selectedAssessment.questions.length === 0 ? (
                  <div className="text-muted text-center py-4 small">No questions linked yet. Add some questions above!</div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {selectedAssessment.questions.map((q, idx) => (
                      <div key={q.id} className="p-3 bg-light rounded border d-flex justify-content-between align-items-start small">
                        <div>
                          <div className="fw-bold text-dark mb-2">Q{idx + 1}. {q.questionText}</div>
                          <div className="row g-2 text-muted">
                            <div className="col-6"><strong>A:</strong> {q.optionA}</div>
                            <div className="col-6"><strong>B:</strong> {q.optionB}</div>
                            <div className="col-6"><strong>C:</strong> {q.optionC}</div>
                            <div className="col-6"><strong>D:</strong> {q.optionD}</div>
                          </div>
                          <div className="mt-2 text-success fw-bold">Correct Option: Option {q.correctOption}</div>
                        </div>
                        <button type="button" className="btn btn-outline-danger btn-sm border-0 p-1" onClick={() => handleDeleteQuestion(q.id)}><FaTrash /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card shadow-sm border-0 p-5 bg-white text-center text-muted">
              <FaInfoCircle className="fs-3 mb-2" />
              <h5>Select a Video MCQ Chapter</h5>
              <p className="small mb-0">Select an assessment from the left list to manage its questions.</p>
            </div>
          )}
        </div>
      </div>

      {/* Video Preview Modal */}
      {previewVideoUrl && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)', zIndex: 1055 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold font-heading text-dark m-0">Video Preview</h5>
                <button type="button" onClick={() => setPreviewVideoUrl(null)} className="btn-close" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4 bg-dark text-center">
                <div className="ratio ratio-16x9 rounded overflow-hidden">
                  <video src={previewVideoUrl} controls autoPlay preload="auto" playsInline style={{ width: '100%', height: '100%' }} />
                </div>
              </div>
              <div className="modal-footer border-top bg-light px-4 py-2">
                <button type="button" onClick={() => setPreviewVideoUrl(null)} className="btn btn-secondary btn-sm px-3">Close Preview</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoAssessmentManagement;
