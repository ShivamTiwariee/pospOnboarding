import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaTrash, FaPlus, FaCogs, FaClipboardList } from 'react-icons/fa';

export const AdminMasters = () => {
  const [activeTab, setActiveTab] = useState('masters');
  const [masters, setMasters] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [newMaster, setNewMaster] = useState({ type: 'STATE', code: '', name: '' });
  const [newQuestion, setNewQuestion] = useState({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A' });

  const loadData = () => {
    API.get('/masters').then(res => setMasters(res.data)).catch(err => console.error(err));
    API.get('/masters/questions').then(res => setQuestions(res.data)).catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddMaster = (e) => {
    e.preventDefault();
    API.post('/masters', newMaster).then(() => {
      loadData();
      setNewMaster({ type: 'STATE', code: '', name: '' });
    }).catch(err => console.error(err));
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    API.post('/masters/questions', newQuestion).then(() => {
      loadData();
      setNewQuestion({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A' });
    }).catch(err => console.error(err));
  };

  const handleDeleteMaster = (id) => {
    API.delete(`/masters/${id}`).then(() => loadData()).catch(err => console.error(err));
  };

  const handleDeleteQuestion = (id) => {
    API.delete(`/masters/questions/${id}`).then(() => loadData()).catch(err => console.error(err));
  };

  return (
    <div>
      <h3 className="fw-bold mb-1 text-dark" style={{ fontFamily: 'Outfit' }}>Masters Center</h3>
      <p className="text-muted small">Configure global location master data and MCQ question pools</p>

      <ul className="nav nav-tabs mt-3 small">
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'masters' ? 'active' : ''}`} onClick={() => setActiveTab('masters')}><FaCogs className="me-1" /> General Masters</button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'questions' ? 'active' : ''}`} onClick={() => setActiveTab('questions')}><FaClipboardList className="me-1" /> Questions Bank</button>
        </li>
      </ul>

      <div className="card shadow-sm border-0 p-3 bg-white mt-3">
        {activeTab === 'masters' && (
          <div className="row g-3">
            <div className="col-md-8 border-end pr-3">
              <h6 className="fw-bold mb-3 text-dark">Active System Masters</h6>
              <div className="table-responsive small" style={{ maxHeight: '350px' }}>
                <table className="table table-sm align-middle">
                  <thead><tr><th>Type</th><th>Code</th><th>Name</th><th>Action</th></tr></thead>
                  <tbody>
                    {masters.map(m => (
                      <tr key={m.id}>
                        <td>{m.type}</td><td>{m.code}</td><td>{m.name}</td>
                        <td><button className="btn btn-sm text-danger" onClick={() => handleDeleteMaster(m.id)}><FaTrash /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <form onSubmit={handleAddMaster} className="col-md-4 small">
              <h6 className="fw-bold mb-3 text-dark">Add New Master</h6>
              <div className="mb-2">
                <label className="form-label small">Type</label>
                <select className="form-select form-select-sm" value={newMaster.type} onChange={e => setNewMaster({...newMaster, type: e.target.value})}>
                  <option value="STATE">STATE</option><option value="CITY">CITY</option><option value="INSURANCE_COMPANY">INSURANCE COMPANY</option>
                </select>
              </div>
              <div className="mb-2">
                <label className="form-label small">Code</label>
                <input type="text" className="form-control form-control-sm" value={newMaster.code} onChange={e => setNewMaster({...newMaster, code: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label small">Name</label>
                <input type="text" className="form-control form-control-sm" value={newMaster.name} onChange={e => setNewMaster({...newMaster, name: e.target.value})} required />
              </div>
              <button type="submit" className="btn btn-sm btn-primary w-100"><FaPlus /> Add Master</button>
            </form>
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="row g-3">
            <div className="col-md-8 border-end pr-3">
              <h6 className="fw-bold mb-3 text-dark">MCQ Exam Questions</h6>
              <div className="table-responsive small" style={{ maxHeight: '350px' }}>
                <table className="table table-sm align-middle">
                  <thead><tr><th>Question Text</th><th>Correct</th><th>Action</th></tr></thead>
                  <tbody>
                    {questions.map(q => (
                      <tr key={q.id}>
                        <td className="text-truncate" style={{ maxWidth: '300px' }}>{q.questionText}</td>
                        <td>{q.correctOption}</td>
                        <td><button className="btn btn-sm text-danger" onClick={() => handleDeleteQuestion(q.id)}><FaTrash /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <form onSubmit={handleAddQuestion} className="col-md-4 small">
              <h6 className="fw-bold mb-3 text-dark">Add MCQ Question</h6>
              <input type="text" className="form-control form-control-sm mb-2" placeholder="Question Title..." value={newQuestion.questionText} onChange={e => setNewQuestion({...newQuestion, questionText: e.target.value})} required />
              {['A', 'B', 'C', 'D'].map(o => (
                <input key={o} type="text" className="form-control form-control-sm mb-2" placeholder={`Option ${o}...`} value={newQuestion[`option${o}`]} onChange={e => setNewQuestion({...newQuestion, [`option${o}`]: e.target.value})} required />
              ))}
              <select className="form-select form-select-sm mb-3" value={newQuestion.correctOption} onChange={e => setNewQuestion({...newQuestion, correctOption: e.target.value})}>
                <option value="A">Correct: A</option><option value="B">Correct: B</option><option value="C">Correct: C</option><option value="D">Correct: D</option>
              </select>
              <button type="submit" className="btn btn-sm btn-primary w-100"><FaPlus /> Add Question</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMasters;
