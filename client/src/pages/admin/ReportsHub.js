import React, { useState } from 'react';
import API from '../../services/api';
import { FaFileExcel, FaSearch, FaFileInvoice } from 'react-icons/fa';

export const ReportsHub = () => {
  const [type, setType] = useState('posp');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFetchReport = () => {
    setLoading(true);
    API.get(`/reports?type=${type}`)
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const handleExportExcel = () => {
    API.get(`/reports/export?type=${type}`, { responseType: 'blob' })
      .then(res => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `report-${type}-${Date.now()}.xlsx`);
        document.body.appendChild(link);
        link.click();
      })
      .catch(err => console.error(err));
  };

  return (
    <div>
      <h3 className="fw-bold mb-1 text-dark" style={{ fontFamily: 'Outfit' }}>Reports & Analytics</h3>
      <p className="text-muted small">Export operations audits, assessment logs, and partner states summaries</p>

      {/* Filters Hub */}
      <div className="card shadow-sm border-0 p-3 bg-white mt-3 d-flex flex-row gap-3 align-items-center">
        <div style={{ minWidth: '220px' }}>
          <select className="form-select form-select-sm" value={type} onChange={e => setType(e.target.value)}>
            <option value="posp">POSP Onboarding Registrations</option>
            <option value="exams">MCQ Exam Grading Attempts</option>
          </select>
        </div>
        <button className="btn btn-sm btn-primary d-flex align-items-center gap-1 text-white" onClick={handleFetchReport} disabled={loading}>
          <FaSearch /> Run Query
        </button>
        {data.length > 0 && (
          <button className="btn btn-sm btn-success d-flex align-items-center gap-1 text-white" onClick={handleExportExcel}>
            <FaFileExcel /> Export to Excel
          </button>
        )}
      </div>

      {/* Table view */}
      <div className="card shadow-sm border-0 p-3 bg-white mt-3">
        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
        ) : data.length > 0 ? (
          <div className="table-responsive small">
            <table className="table table-hover align-middle mb-0">
              {type === 'posp' ? (
                <>
                  <thead><tr><th>Name</th><th>City</th><th>Qualification</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.map((r, i) => (
                      <tr key={i}>
                        <td>{r.fullName || 'Draft Candidate'}</td>
                        <td>{r.city || 'N/A'}</td>
                        <td>{r.qualification}</td>
                        <td><span className="badge bg-light text-dark border">{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </>
              ) : (
                <>
                  <thead><tr><th>Score</th><th>Total Questions</th><th>Passed</th><th>Date Completed</th></tr></thead>
                  <tbody>
                    {data.map((r, i) => (
                      <tr key={i}>
                        <td>{r.score}</td>
                        <td>{r.totalQuestions}</td>
                        <td><span className={`badge ${r.passed ? 'bg-success' : 'bg-danger'}`}>{r.passed ? 'PASSED' : 'FAILED'}</span></td>
                        <td>{new Date(r.completedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
            </table>
          </div>
        ) : (
          <div className="text-center py-5 text-muted small"><FaFileInvoice className="fs-1 mb-2" /><br />Run query to fetch statistics</div>
        )}
      </div>
    </div>
  );
};

export default ReportsHub;
