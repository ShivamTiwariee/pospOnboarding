import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaAward, FaDownload, FaEnvelope, FaSpinner } from 'react-icons/fa';

export const CertificatePortal = () => {
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadCertificate = () => {
    API.post('/certificates/issue')
      .then(res => {
        setCertificate(res.data);
        setLoading(false);
      })
      .catch(err => {
        setLoading(false);
        console.error(err);
      });
  };

  useEffect(() => {
    loadCertificate();
  }, []);

  const handleDownload = () => {
    setActionLoading(true);
    API.get('/certificates/download', { responseType: 'blob' })
      .then(res => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `POSP-Certificate-${certificate?.certificateNumber}.pdf`);
        document.body.appendChild(link);
        link.click();
        setActionLoading(false);
      })
      .catch(() => setActionLoading(false));
  };

  const handleEmail = () => {
    setActionLoading(true);
    API.post('/certificates/email')
      .then(() => {
        setMsg('Certificate sent successfully to your registered email!');
        setActionLoading(false);
      })
      .catch(() => setActionLoading(false));
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center p-5">
        <FaSpinner className="spinner-border text-primary fs-3" />
      </div>
    );
  }

  return (
    <div className="text-center" style={{ maxWidth: '650px', margin: '0 auto' }}>
      <h3 className="fw-bold mb-1 text-dark" style={{ fontFamily: 'Outfit' }}>Certificate Desk</h3>
      <p className="text-muted small">Download or dispatch your authorized digital insurance license</p>
      
      {msg && <div className="alert alert-success py-2 small">{msg}</div>}

      {certificate ? (
        <div className="card shadow-sm border-0 p-5 bg-white mt-4">
          <FaAward className="text-warning fs-1 mb-4" />
          <h4 className="fw-bold text-dark mb-1">Your License is Active!</h4>
          <p className="text-muted small mb-4">Certificate Number: {certificate.certificateNumber}</p>
          
          {/* Certificate mock rendering */}
          <div className="border border-dark p-4 rounded mb-4 text-start position-relative bg-light" style={{ borderStyle: 'double' }}>
            <h5 className="text-center fw-bold text-primary mb-3">POSP LICENSE CERTIFICATE</h5>
            <p className="small mb-1 text-muted">This certifies that you have completed the regulatory course.</p>
            <p className="small"><strong>Serial Number:</strong> {certificate.certificateNumber}</p>
            <p className="small"><strong>Date of Issuance:</strong> {new Date(certificate.issuedAt).toLocaleDateString()}</p>
          </div>

          <div className="d-flex gap-3 justify-content-center">
            <button className="btn btn-primary btn-animate d-flex align-items-center gap-2 text-white small" onClick={handleDownload} disabled={actionLoading}>
              <FaDownload /> Download PDF
            </button>
            <button className="btn btn-outline-success btn-animate d-flex align-items-center gap-2 small" onClick={handleEmail} disabled={actionLoading}>
              <FaEnvelope /> Email to Me
            </button>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm border-0 p-5 bg-white mt-4 text-center">
          <h5>No Certificate Available</h5>
          <p className="text-muted small">You will be eligible to claim your license once you pass the MCQ assessment.</p>
        </div>
      )}
    </div>
  );
};

export default CertificatePortal;
