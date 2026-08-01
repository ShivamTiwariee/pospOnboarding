import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';
import { BASE_URL } from '../../services/api';

export const QuestionModal = ({ show, question, onClose, onSave }) => {
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctOption, setCorrectOption] = useState('A');
  const [marks, setMarks] = useState(1);
  const [negativeMarks, setNegativeMarks] = useState(0);
  const [status, setStatus] = useState('active');
  const [videoFile, setVideoFile] = useState(null);

  useEffect(() => {
    if (question) {
      setQuestionText(question.questionText || '');
      setOptionA(question.optionA || '');
      setOptionB(question.optionB || '');
      setOptionC(question.optionC || '');
      setOptionD(question.optionD || '');
      setCorrectOption(question.correctOption || 'A');
      setMarks(question.marks !== undefined ? question.marks : 1);
      setNegativeMarks(question.negativeMarks !== undefined ? question.negativeMarks : 0);
      setStatus(question.status || 'active');
      setVideoFile(null);
    } else {
      setQuestionText('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectOption('A');
      setMarks(1);
      setNegativeMarks(0);
      setStatus('active');
      setVideoFile(null);
    }
  }, [question, show]);

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: question?.id,
      questionText, optionA, optionB, optionC, optionD,
      correctOption, marks, negativeMarks, status,
      video: videoFile
    });
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>
          
          <div className="modal-header border-bottom bg-light px-4 py-3">
            <h5 className="modal-title fw-bold font-heading text-dark m-0">
              {question ? 'Modify Question Details' : 'Add New Manual Question'}
            </h5>
            <button type="button" onClick={onClose} className="btn-close" aria-label="Close"></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary text-uppercase">Question Description *</label>
                <textarea className="form-control" rows="3" placeholder="Enter question content..." value={questionText} onChange={e => setQuestionText(e.target.value)} required />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary text-uppercase">Question Video (MP4) - Optional</label>
                <input 
                  type="file" 
                  className="form-control" 
                  accept="video/mp4" 
                  onChange={e => setVideoFile(e.target.files[0])} 
                />
                {question?.videoUrl && (
                  <div className="form-text text-success small mt-1">
                    Current Video: <a href={question.videoUrl.startsWith('http') ? question.videoUrl : `${BASE_URL}${question.videoUrl}`} target="_blank" rel="noreferrer">Open Video Link</a>
                  </div>
                )}
              </div>

              <div className="row mb-3">
                <div className="col-md-6 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Option A *</label>
                  <input type="text" className="form-control" value={optionA} onChange={e => setOptionA(e.target.value)} required />
                </div>
                <div className="col-md-6 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Option B *</label>
                  <input type="text" className="form-control" value={optionB} onChange={e => setOptionB(e.target.value)} required />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Option C *</label>
                  <input type="text" className="form-control" value={optionC} onChange={e => setOptionC(e.target.value)} required />
                </div>
                <div className="col-md-6 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Option D *</label>
                  <input type="text" className="form-control" value={optionD} onChange={e => setOptionD(e.target.value)} required />
                </div>
              </div>

              <div className="row mb-1">
                <div className="col-md-4 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Correct Option *</label>
                  <select className="form-select" value={correctOption} onChange={e => setCorrectOption(e.target.value)}>
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div className="col-md-2 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Marks</label>
                  <input type="number" className="form-control" min="1" value={marks} onChange={e => setMarks(parseInt(e.target.value, 10))} />
                </div>
                <div className="col-md-3 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Negative Marks</label>
                  <input type="number" step="0.25" min="0" className="form-control" value={negativeMarks} onChange={e => setNegativeMarks(parseFloat(e.target.value))} />
                </div>
                <div className="col-md-3 mb-2">
                  <label className="form-label small fw-bold text-secondary text-uppercase">Status</label>
                  <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="modal-footer border-top bg-light px-4 py-3">
              <button type="button" onClick={onClose} className="btn btn-outline-secondary px-3 d-flex align-items-center gap-1">
                <FaTimes /> Cancel
              </button>
              <button type="submit" className="btn btn-primary px-4 d-flex align-items-center gap-1">
                <FaSave /> {question ? 'Update Question' : 'Save Question'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuestionModal;
