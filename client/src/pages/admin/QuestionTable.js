import React from 'react';
import { FaEdit, FaTrashAlt } from 'react-icons/fa';
import API from '../../services/api';

export const QuestionTable = ({ questions, onEdit, onDelete, onWatchVideo }) => {
  if (!questions || !questions.length) {
    return (
      <div className="card shadow-sm">
        <div className="card-body text-center p-5 text-muted">
          No questions registered in the system yet. Use the manual form or CSV upload to add some!
        </div>
      </div>
    );
  }

  return (
    <div className="card shadow-sm border-0">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light font-heading text-secondary" style={{ fontSize: '12px', fontWeight: 'bold' }}>
            <tr>
              <th style={{ width: '60px' }}>ID</th>
              <th>Question Detail</th>
              <th>Options (A-D)</th>
              <th className="text-center" style={{ width: '100px' }}>Correct Key</th>
              <th className="text-center" style={{ width: '120px' }}>Marks (Pos/Neg)</th>
              <th className="text-center" style={{ width: '100px' }}>Status</th>
              <th className="text-center" style={{ width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody style={{ fontSize: '13px' }}>
            {questions.map((q, index) => (
              <tr key={q.id}>
                <td className="fw-semibold text-muted">#{q.id}</td>
                <td>
                  <div className="fw-semibold text-dark mb-1" style={{ whiteSpace: 'pre-wrap' }}>
                    {q.questionText}
                  </div>
                  {q.videoUrl && (() => {
                    const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
                    const videoUrl = q.videoUrl.startsWith('http')
                      ? q.videoUrl
                      : `${getBackendUrl()}${q.videoUrl}`;
                    return (
                      <button 
                        type="button"
                        onClick={() => onWatchVideo(videoUrl)} 
                        className="badge bg-primary text-white small fw-bold px-2 py-1 text-decoration-none ms-1 border-0"
                        style={{ fontSize: '10px' }}
                        title="Click to play video"
                      >
                        🎥 Watch Video
                      </button>
                    );
                  })()}
                </td>
                <td>
                  <div className="d-flex flex-column gap-1 text-muted" style={{ fontSize: '11px' }}>
                    <div><strong className="text-primary">A:</strong> {q.optionA}</div>
                    <div><strong className="text-primary">B:</strong> {q.optionB}</div>
                    <div><strong className="text-primary">C:</strong> {q.optionC}</div>
                    <div><strong className="text-primary">D:</strong> {q.optionD}</div>
                  </div>
                </td>
                <td className="text-center">
                  <span className="badge bg-success rounded-circle px-2 py-2 fw-bold" style={{ width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    {q.correctOption}
                  </span>
                </td>
                <td className="text-center text-secondary">
                  <div className="fw-semibold">+{q.marks}</div>
                  <div className="small text-danger">-{q.negativeMarks}</div>
                </td>
                <td className="text-center">
                  <span className={`badge ${q.status === 'active' ? 'bg-light-success text-success' : 'bg-light-danger text-danger'} px-3 py-1 rounded-pill small fw-bold`}>
                    {q.status}
                  </span>
                </td>
                <td className="text-center">
                  <div className="d-flex align-items-center justify-content-center gap-2">
                    <button onClick={() => onEdit(q)} className="btn btn-outline-primary btn-sm p-2" title="Edit Question">
                      <FaEdit />
                    </button>
                    <button onClick={() => onDelete(q.id)} className="btn btn-outline-danger btn-sm p-2" title="Delete Question">
                      <FaTrashAlt />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default QuestionTable;
