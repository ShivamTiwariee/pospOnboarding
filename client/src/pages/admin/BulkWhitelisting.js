import React, { useState } from 'react';
import { bulkWhitelistingApi } from '../../services/api';
import './Admin.css';

export const BulkWhitelisting = () => {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');
  const [history, setHistory] = useState([
    { id: 1, fileName: 'posp_whitelist_july2026.csv', uploadedBy: 'Admin', date: '2026-07-15', count: 450, status: 'Success' },
    { id: 2, fileName: 'roinet_agents_june.csv', uploadedBy: 'Admin', date: '2026-07-02', count: 120, status: 'Success' }
  ]);

  const downloadTemplate = () => {
    const headers = ['mobile', 'pan_number', 'fullName', 'type'];
    const row = ['', '', '', ''];
    const csvContent = [headers.join(','), row.join(',')].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'posp_whitelisting_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setMsg('');
    try {
      const res = await bulkWhitelistingApi(formData);
      const count = res.data.count;

      const newRecord = {
        id: history.length + 1,
        fileName: file.name,
        uploadedBy: 'Admin',
        date: new Date().toISOString().split('T')[0],
        count: count,
        status: 'Success'
      };

      setHistory([newRecord, ...history]);
      setMsg(`File "${file.name}" uploaded and processed successfully! ${count} candidate(s) whitelisted.`);
      setFile(null);
      e.target.reset();
      setTimeout(() => setMsg(''), 5000);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Error processing whitelisting file.';
      if (window.Swal) {
        window.Swal.fire({
          icon: 'error',
          title: 'Upload Blocked',
          text: errMsg,
          confirmButtonColor: '#d33'
        });
      } else {
        alert(errMsg);
      }
    }
  };

  return (
    <div className="card shadow-sm border-0 p-4 bg-white rounded">
      <h4 className="fw-bold mb-1 text-dark font-heading">Bulk Whitelisting</h4>
      <p className="text-muted small mb-4">Upload a CSV containing PAN numbers and mobile numbers to whitelist candidates in bulk.</p>

      {msg && <div className="alert alert-success py-2 small mb-3">{msg}</div>}

      <div className="row g-4 mb-4">
        {/* Upload Form */}
        <div className="col-md-5">
          <form onSubmit={handleUpload} className="p-4 border rounded bg-light">
            <h6 className="fw-bold mb-3">Upload CSV File</h6>
            <div className="mb-3">
              <input 
                type="file" 
                className="form-control" 
                accept=".csv"
                onChange={e => setFile(e.target.files[0])}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary text-white w-100 fw-bold">
              PROCESS CSV FILE
            </button>
          </form>
        </div>

        {/* Info box */}
        <div className="col-md-7">
          <div className="p-4 border rounded bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="fw-bold text-dark m-0">CSV Formatting Guide:</h6>
              <button 
                onClick={downloadTemplate} 
                className="btn btn-outline-primary btn-sm fw-semibold d-flex align-items-center gap-1"
                style={{ fontSize: '11px', padding: '4px 10px' }}
              >
                Download CSV Template
              </button>
            </div>
            <p className="text-muted small mb-3">Ensure your uploaded CSV file matches the column headings below exactly:</p>
            <table className="table table-bordered table-sm small text-center mb-0">
              <thead className="table-light text-secondary">
                <tr>
                  <th>mobile</th>
                  <th>pan_number</th>
                  <th>fullName</th>
                  <th>type</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>8521149982</td>
                  <td>BBMPD0000C</td>
                  <td>SHIVANI</td>
                  <td>POSP (ROINET)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <h5 className="fw-bold text-dark mb-3">Whitelisting Import History</h5>
      <div className="table-responsive small">
        <table className="table table-bordered table-hover align-middle mb-0 text-center">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>File Name</th>
              <th>Uploaded By</th>
              <th>Upload Date</th>
              <th>Count</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.map(h => (
              <tr key={h.id}>
                <td>{h.id}</td>
                <td className="text-start"><code>{h.fileName}</code></td>
                <td>{h.uploadedBy}</td>
                <td>{h.date}</td>
                <td><strong>{h.count}</strong></td>
                <td><span className="badge bg-success">{h.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BulkWhitelisting;
