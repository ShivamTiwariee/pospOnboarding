import React, { useState, useEffect } from 'react';
import { FaPlus, FaSearch, FaBookOpen, FaAward } from 'react-icons/fa';
import { 
  getPassingPercentageApi, 
  savePassingPercentageApi, 
  getAdminQuestionsApi, 
  createQuestionApi, 
  updateQuestionApi, 
  deleteQuestionApi 
} from '../../services/api';
import BulkUploadZone from './BulkUploadZone';
import QuestionTable from './QuestionTable';
import QuestionModal from './QuestionModal';

export const QuestionManagement = () => {
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(null);
  
  const [passingPercentage, setPassingPercentage] = useState(50);
  const [tempPassing, setTempPassing] = useState(50);
  const [isEditingPassing, setIsEditingPassing] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await getAdminQuestionsApi();
      setQuestions(res.data || []);
    } catch (e) {
      console.error('Failed to load questions:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPassingPercentage = async () => {
    try {
      const res = await getPassingPercentageApi();
      if (res.data && res.data.passingPercentage !== undefined) {
        setPassingPercentage(res.data.passingPercentage);
      }
    } catch (e) {
      console.error('Failed to load passing percentage:', e);
    }
  };

  const handleSavePassing = async () => {
    const val = parseFloat(tempPassing);
    if (isNaN(val) || val < 0 || val > 100) {
      alert('Please enter a valid percentage between 0 and 100.');
      return;
    }
    try {
      await savePassingPercentageApi({ passingPercentage: val });
      setPassingPercentage(val);
      setIsEditingPassing(false);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to save passing criteria.');
    }
  };

  useEffect(() => {
    fetchQuestions();
    fetchPassingPercentage();
  }, []);

  const handleSave = async (data) => {
    try {
      const formData = new FormData();
      formData.append('questionText', data.questionText);
      formData.append('optionA', data.optionA);
      formData.append('optionB', data.optionB);
      formData.append('optionC', data.optionC);
      formData.append('optionD', data.optionD);
      formData.append('correctOption', data.correctOption);
      formData.append('marks', data.marks);
      formData.append('negativeMarks', data.negativeMarks);
      formData.append('status', data.status);
      if (data.video) {
        formData.append('video', data.video);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      if (data.id) {
        await updateQuestionApi(data.id, formData);
      } else {
        await createQuestionApi(formData);
      }
      setShowModal(false);
      fetchQuestions();
    } catch (e) {
      alert(e.response?.data?.message || 'Error occurred while saving question.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) return;
    try {
      await deleteQuestionApi(id);
      fetchQuestions();
    } catch (e) {
      alert(e.response?.data?.message || 'Error occurred while deleting question.');
    }
  };

  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setShowModal(true);
  };

  const handleOpenEdit = (q) => {
    setEditingQuestion(q);
    setShowModal(true);
  };

  const filtered = questions.filter(q => 
    q.questionText?.toLowerCase().includes(search.toLowerCase()) ||
    q.correctOption?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container-fluid p-0">
      {/* Overview stats & Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold font-heading text-dark m-0">Question Bank Manager</h2>
          <span className="text-muted small">Manage assessment questions and bulk upload CSV sheets.</span>
        </div>
        <button onClick={handleOpenAdd} className="btn btn-primary d-flex align-items-center gap-2 px-4 shadow-sm">
          <FaPlus /> Add Single Question
        </button>
      </div>

      <div className="row">
        {/* Bulk upload widget */}
        <div className="col-lg-4 mb-4">
          <BulkUploadZone onUploadSuccess={fetchQuestions} />

          <div className="card shadow-sm border-0 bg-primary text-white p-4">
            <div className="d-flex align-items-center gap-3">
              <FaBookOpen style={{ fontSize: '32px' }} />
              <div>
                <h5 className="fw-bold m-0">Exam Status</h5>
                <span className="small text-white-50">Active questions inside database</span>
              </div>
            </div>
            <h1 className="fw-bold mt-3 mb-0" style={{ fontSize: '48px' }}>
              {questions.length}
            </h1>
          </div>

          <div className="card shadow-sm border-0 bg-white p-4 mt-3">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div style={{ backgroundColor: '#fef3c7', padding: '10px', borderRadius: '8px', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FaAward style={{ fontSize: '20px' }} />
              </div>
              <div>
                <h6 className="fw-bold m-0 text-dark">Passing Criteria</h6>
                <span className="small text-muted" style={{ fontSize: '10px' }}>Required to pass assessment</span>
              </div>
            </div>
            
            <div className="d-flex align-items-baseline gap-2 mb-3">
              <h1 className="fw-bold m-0 text-primary" style={{ fontSize: '32px' }}>{passingPercentage}%</h1>
              <span className="text-muted small" style={{ fontSize: '11px' }}>of total marks</span>
            </div>

            {isEditingPassing ? (
              <div className="d-flex gap-2 align-items-center">
                <input 
                  type="number" 
                  className="form-control form-control-sm" 
                  style={{ width: '80px', height: '31px' }}
                  min="0" 
                  max="100" 
                  value={tempPassing} 
                  onChange={(e) => setTempPassing(e.target.value)} 
                />
                <button onClick={handleSavePassing} className="btn btn-success btn-sm text-white px-2 py-1" style={{ fontSize: '11px' }}>Save</button>
                <button onClick={() => setIsEditingPassing(false)} className="btn btn-light btn-sm px-2 py-1" style={{ fontSize: '11px' }}>Cancel</button>
              </div>
            ) : (
              <button 
                onClick={() => { setTempPassing(passingPercentage); setIsEditingPassing(true); }} 
                className="btn btn-outline-primary btn-sm w-100 fw-semibold"
                style={{ fontSize: '11.5px', padding: '6px 12px' }}
              >
                Edit Cutoff Percentage
              </button>
            )}
          </div>
        </div>

        {/* Question ledger */}
        <div className="col-lg-8 mb-4">
          <div className="card shadow-sm mb-3">
            <div className="card-body p-3">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 text-muted"><FaSearch /></span>
                <input 
                  type="text" 
                  className="form-control border-start-0 ps-0" 
                  placeholder="Search questions by text description..." 
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center p-5 text-muted">
              <div className="spinner-border text-primary mb-2" role="status"></div>
              <div>Retrieving question logs...</div>
            </div>
          ) : (
            <QuestionTable questions={filtered} onEdit={handleOpenEdit} onDelete={handleDelete} onWatchVideo={(url) => setPreviewVideoUrl(url)} />
          )}
        </div>
      </div>

      {/* Manual Modals */}
      <QuestionModal 
        show={showModal} 
        question={editingQuestion} 
        onClose={() => setShowModal(false)} 
        onSave={handleSave} 
      />
      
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

export default QuestionManagement;
