import React from 'react';
import { useSelector } from 'react-redux';
import { FaFilePdf } from 'react-icons/fa';

export const Step4Identity = ({ register, errors, documents, onFileChange }) => {
  const { user } = useSelector(state => state.auth);
  const isDp = user?.roleName === 'DP User';

  const docTypes = isDp 
    ? [
        { type: 'PAN', label: 'Upload PAN Copy *' },
        { type: 'DP_Application', label: 'Upload DP Application (Fill DP Application and then upload doc) *' }
      ]
    : [
        { type: 'PAN', label: 'PAN Card Upload' },
        { type: 'Aadhaar', label: 'Aadhaar Card Upload' },
        { type: 'Photo', label: 'Passport Size Photo' },
        { type: 'EducationalCertificate', label: 'Educational Certificate' },
        { type: 'CancelledCheque', label: 'Cancelled Cheque' }
      ];

  const getDocStatus = (type) => {
    const doc = documents.find(d => d.documentType === type);
    if (!doc) return { text: 'Not Uploaded', badge: 'bg-secondary' };
    if (doc.status === 'approved') return { text: 'Verified', badge: 'bg-success' };
    if (doc.status === 'rejected') return { text: `Rejected: ${doc.remarks || ''}`, badge: 'bg-danger' };
    return { text: 'Pending Verification', badge: 'bg-warning text-dark' };
  };

  return (
    <div className="card shadow-sm p-4 border-0 bg-white">
      <h5 className="fw-bold text-dark mb-3 font-heading">
        {isDp ? 'PAN Details' : 'Step 4: Identity & Document Uploads'}
      </h5>
      
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">PAN Number *</label>
          <input type="text" className={`form-control form-control-sm ${errors.panNumber ? 'is-invalid' : ''}`} placeholder="10-digit alphanumeric" {...register('panNumber')} />
          {errors.panNumber && <div className="invalid-feedback">{errors.panNumber.message}</div>}
        </div>

        {!isDp && (
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Aadhaar Card Number</label>
            <input type="text" className={`form-control form-control-sm ${errors.aadhaarNumber ? 'is-invalid' : ''}`} placeholder="12-digit number" {...register('aadhaarNumber')} />
            {errors.aadhaarNumber && <div className="invalid-feedback">{errors.aadhaarNumber.message}</div>}
          </div>
        )}
      </div>

      <div className="border-top pt-3">
        <h6 className="fw-bold text-dark mb-3">Upload Documents (PDF, PNG, JPG - Max 5MB)</h6>
        
        <div className="row g-3">
          {docTypes.map(doc => {
            const status = getDocStatus(doc.type);
            const uploadedFile = documents.find(d => d.documentType === doc.type);
            return (
              <div key={doc.type} className="col-12 col-md-6">
                <div className="p-3 border rounded bg-light d-flex flex-column gap-2">
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="small fw-semibold text-dark">{doc.label}</span>
                    <span className={`badge ${status.badge} small`}>{status.text}</span>
                  </div>
                  
                  {doc.type === 'DP_Application' && (
                    <button type="button" className="btn btn-sm btn-dark text-white fw-bold d-flex align-items-center gap-2 mb-1 w-fit" onClick={() => window.open('/uploads/training/mod1.pdf', '_blank')}>
                      <FaFilePdf /> DOWNLOAD DP APPLICATION
                    </button>
                  )}

                  <input type="file" className="form-control form-control-sm" onChange={(e) => onFileChange(doc.type, e.target.files[0])} />
                  {uploadedFile && (
                    <div className="text-muted file-display-name text-truncate">
                      File: {uploadedFile.fileName}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Step4Identity;
