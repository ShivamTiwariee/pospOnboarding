import React, { useState } from 'react';
import { FaUpload, FaDownload, FaFileCsv } from 'react-icons/fa';
import API from '../../services/api';

export const BulkUploadZone = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMsg('');
      setErr('');
    }
  };

  const handleDownloadTemplate = () => {
    const csvContent = "questionText,optionA,optionB,optionC,optionD,correctOption,marks,negativeMarks\n" +
      "\"Which type of motor policy is mandatory by law in India?\",\"Comprehensive\",\"Third Party Only\",\"Own Damage Only\",\"Personal Accident\",\"B\",\"1\",\"0.0\"\n" +
      "\"What is the full form of POSP in insurance?\",\"Point of Sale Person\",\"Point of Service Provider\",\"Product On-boarding Sales Person\",\"Process of Sales Partner\",\"A\",\"1\",\"0.25\"";
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "questions_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErr('Please select a CSV file first.');
      return;
    }
    setUploading(true);
    setErr('');
    setMsg('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await API.post('/admin/questions/bulk-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMsg(res.data.message || 'CSV uploaded successfully!');
      setFile(null);
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to upload CSV file.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold font-heading text-dark m-0">Bulk Questions Upload</h5>
          <button onClick={handleDownloadTemplate} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1">
            <FaDownload /> Download CSV Template
          </button>
        </div>

        <form onSubmit={handleUploadSubmit}>
          <div className="border border-dashed rounded-3 p-4 text-center bg-light mb-3 position-relative" style={{ borderStyle: 'dashed', borderColor: '#cbd5e1' }}>
            <FaFileCsv className="text-secondary mb-2" style={{ fontSize: '40px' }} />
            <p className="small text-muted mb-2">Drag and drop your questions `.csv` file here, or click to browse</p>
            <input type="file" accept=".csv" onChange={handleFileChange} className="form-control form-control-sm mx-auto" style={{ maxWidth: '280px' }} />
            {file && (
              <div className="mt-2 text-primary small fw-semibold">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </div>
            )}
          </div>

          {msg && <div className="alert alert-success py-1 small">{msg}</div>}
          {err && <div className="alert alert-danger py-1 small">{err}</div>}

          <button type="submit" className="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4" disabled={uploading || !file}>
            <FaUpload /> {uploading ? 'Processing CSV...' : 'Upload Question Bank'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BulkUploadZone;
