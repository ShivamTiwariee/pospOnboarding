import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { FaUserShield, FaEnvelope, FaPhoneAlt } from 'react-icons/fa';
import PospDetailsView from './PospDetailsView';
import MispDetailsView from './MispDetailsView';
import '../admin/Admin.css';

export const DPVerificationDetail = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [userAccount, setUserAccount] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [msg, setMsg] = useState('');

  const loadData = () => {
    API.get(`/admin/users`).then(res => {
      const u = res.data.find(user => user.id === parseInt(userId, 10));
      if (u) {
        setUserAccount(u);
        if (u.documents) setDocuments(u.documents);
        setProfile(u.pospProfile || u.mispProfile || null);
      }
    }).catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const handleSubmitOverall = (action) => {
    API.post('/dp/submit-verification', { profileUserId: parseInt(userId, 10), action, remarks })
      .then(() => {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'success',
            title: `Application ${action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Referred Back'}`,
            text: `Application status has been updated successfully.`,
            confirmButtonColor: '#0d6efd'
          }).then(() => {
            navigate(-1);
          });
        } else {
          setMsg(`Application successfully marked as ${action}!`);
          setTimeout(() => navigate(-1), 1500);
        }
      })
      .catch(err => console.error(err));
  };

  const getDocLink = (type) => {
    const doc = documents.find(d => 
      d.documentType.toLowerCase() === type.toLowerCase() || 
      d.documentType.toLowerCase().includes(type.toLowerCase())
    );
    if (!doc) return <span className="text-muted small">Not Uploaded</span>;
    
    const filename = doc.fileUrl.split(/[/\\]/).pop();
    const token = localStorage.getItem('accessToken');
    const downloadUrl = `http://localhost:5000/api/training/document/download/${filename}?token=${token}`;

    return (
      <a 
        href={downloadUrl} 
        target="_blank" 
        rel="noreferrer" 
        className="btn btn-sm btn-link text-primary fw-bold text-decoration-none"
      >
        CLICK HERE
      </a>
    );
  };

  if (!profile) {
    return <div className="p-5 text-center text-muted">Loading profile details...</div>;
  }

  const isMisp = userAccount?.role?.name === 'MISP User';
  const displayName = isMisp ? (profile.businessName || '') : (profile.fullName || '');

  return (
    <div className="container-fluid mt-2 small">
      {msg && <div className="alert alert-success py-2 small">{msg}</div>}

      <div className="row g-4">
        {/* Left Column Profile Summary Panel */}
        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3 bg-white text-center rounded">
            <div className="my-3 text-secondary">
              <FaUserShield style={{ fontSize: '90px', color: '#0b306b' }} />
            </div>
            <h5 className="fw-bold text-dark font-heading mb-1 text-truncate" title={displayName}>
              {displayName.toUpperCase()}
            </h5>
            <div className="text-muted small mb-2">
              {isMisp ? 'MISP Corporate Partner' : `POSP Candidate (S/O: ${profile.fatherName || 'N/A'})`}
            </div>
            <div className="text-muted small border-bottom pb-3 mb-3">
              Role: {userAccount?.role?.name || 'N/A'}
            </div>

            {/* Blue Contact Block */}
            <div className="p-3 rounded text-white text-start shadow-sm" style={{ backgroundColor: '#0b306b' }}>
              <div className="d-flex align-items-center gap-2 mb-2" style={{ wordBreak: 'break-all', fontSize: '11px' }}>
                <FaEnvelope /> {userAccount?.email}
              </div>
              <div className="d-flex align-items-center gap-2" style={{ fontSize: '11px' }}>
                <FaPhoneAlt /> {userAccount?.mobile}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column Details Grids */}
        <div className="col-md-9 d-flex flex-column gap-4">
          {isMisp ? (
            <MispDetailsView profile={profile} getDocLink={getDocLink} />
          ) : (
            <PospDetailsView profile={profile} getDocLink={getDocLink} />
          )}

          {/* Audit Feedback Textbox */}
          <div className="card shadow-sm border-0 p-3 bg-white rounded">
            <label className="form-label small fw-semibold text-dark mb-2">Remarks / Admin Comments</label>
            <textarea 
              rows="3" 
              className="form-control" 
              placeholder="Enter remarks..." 
              value={remarks} 
              onChange={e => setRemarks(e.target.value)} 
            />
          </div>

          {/* Verification Actions */}
          <div className="d-flex gap-3 justify-content-end mb-5">
            <button className="btn btn-success px-4 text-white fw-bold" onClick={() => handleSubmitOverall('approve')}>
              Approve
            </button>
            <button className="btn btn-warning px-4 text-dark fw-bold" onClick={() => handleSubmitOverall('refer_back')}>
              Refer Back
            </button>
            <button className="btn btn-danger px-4 text-white fw-bold" onClick={() => handleSubmitOverall('reject')}>
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DPVerificationDetail;
