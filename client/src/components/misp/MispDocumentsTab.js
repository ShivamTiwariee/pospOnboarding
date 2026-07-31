import React from 'react';

export const MispDocumentsTab = ({ register, documents, onFileChange, watch }) => {
  const selectedAddressType = watch ? watch('addressProofType') : '';

  const getDocStatusInfo = (type) => {
    const doc = documents.find(d => d.documentType === type);
    if (!doc) return { text: 'Not Uploaded', badge: 'bg-secondary' };
    if (doc.status === 'approved') return { text: 'Verified', badge: 'bg-success' };
    if (doc.status === 'rejected') return { text: `Rejected: ${doc.remarks || ''}`, badge: 'bg-danger' };
    return { text: 'Pending Verification', badge: 'bg-warning text-dark' };
  };

  const uploadFields = [
    { type: 'PANUpload', label: 'Upload PAN Copy *' },
    { type: 'GSTUpload', label: 'Upload GST Copy *' },
    { type: 'AddressProof', label: 'Upload Address Proof *' },
    { type: 'LOI', label: 'Upload LOI (Letter of Intent) *' },
    { type: 'CIN', label: 'Upload CIN (Corporate Identification Number) *' },
    { type: 'CancelledCheque', label: 'Upload Cancelled Cheque *' },
    { type: 'MSMECertificate', label: 'Upload MSME Certificate' },
    { type: 'DeclarationDeed', label: 'Upload Declaration Form / MOA / Deed *' },
    { type: 'AgreementUpload', label: 'Upload Scanned Agreement *' }
  ];

  return (
    <div className="p-3 bg-white">
      <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">GST, PAN & Address Proof details</h6>
      <div className="row g-3 mb-4 small">
        <div className="col-md-4">
          <label className="form-label fw-semibold">PAN Number *</label>
          <input type="text" className="form-control form-control-sm" {...register('panNumber')} />
        </div>
        <div className="col-md-4">
          <label className="form-label fw-semibold">GST No. *</label>
          <input type="text" className="form-control form-control-sm" {...register('gstNumber')} />
        </div>
        <div className="col-md-4">
          <label className="form-label fw-semibold">Upload Address Proof *</label>
          <select className="form-select form-select-sm" {...register('addressProofType')}>
            <option value="">--SELECT UPLOAD ADDRESS TYPE--</option>
            <option value="RENT AGREEMENT">RENT AGREEMENT</option>
            <option value="SALE AGREEMENT">SALE AGREEMENT</option>
            <option value="TRADE LICENSE">TRADE LICENSE</option>
            <option value="MTNL BILL/BSNL BILL">MTNL BILL/BSNL BILL</option>
            <option value="PROPERTY TAX CHALLAN">PROPERTY TAX CHALLAN</option>
            <option value="ELECTRICITY BILL">ELECTRICITY BILL</option>
            <option value="OTHERS">OTHERS</option>
          </select>
        </div>
      </div>

      <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">Upload requested Documents (PDF, PNG, JPG)</h6>
      <div className="row g-3 mb-4">
        {uploadFields.map(field => {
          const status = getDocStatusInfo(field.type);
          const uploadedFile = documents.find(d => d.documentType === field.type);
          
          let displayLabel = field.label;
          if (field.type === 'AddressProof' && selectedAddressType) {
            displayLabel = `Upload ${selectedAddressType} *`;
          }

          return (
            <div key={field.type} className="col-md-6">
              <div className="p-2 border rounded bg-light d-flex flex-column gap-1">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="small fw-semibold text-dark">{displayLabel}</span>
                  <span className={`badge ${status.badge} small`}>{status.text}</span>
                </div>
                <input type="file" className="form-control form-control-sm" onChange={e => onFileChange(field.type, e.target.files[0])} />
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

      <div className="form-check mb-4 small">
        <input className="form-check-input" type="checkbox" id="msmeDecl" {...register('msmeRegistered')} />
        <label className="form-check-label text-muted" htmlFor="msmeDecl">
          I hereby declare that my organization is registered under MSME act of 2006
        </label>
      </div>

      <h6 className="fw-bold border-bottom pb-2 mb-3 text-primary">Bank Details & Declarations</h6>
      <div className="row g-3 mb-3 small">
        <div className="col-md-4">
          <label className="form-label">Account Type *</label>
          <select className="form-select form-select-sm" {...register('accountType')}>
            <option value="CURRENT">CURRENT</option><option value="SAVINGS">SAVINGS</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Account No. *</label>
          <input type="text" className="form-control form-control-sm" {...register('accountNumber')} />
        </div>
        <div className="col-md-4">
          <label className="form-label">IFSC Code *</label>
          <input type="text" className="form-control form-control-sm" {...register('ifsc')} />
        </div>
        <div className="col-md-4">
          <label className="form-label">Bank Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('bankName')} />
        </div>
        <div className="col-md-4">
          <label className="form-label">Branch Name *</label>
          <input type="text" className="form-control form-control-sm" {...register('branch')} />
        </div>
        <div className="col-md-4">
          <label className="form-label">MICR Code *</label>
          <input type="text" className="form-control form-control-sm" {...register('micr')} />
        </div>
      </div>

      <div className="d-flex flex-column gap-2 small border-top pt-3">
        <div className="form-check">
          <input className="form-check-input" type="checkbox" id="decl1" {...register('notEngaged')} />
          <label className="form-check-label text-muted" htmlFor="decl1">
            I hereby declare that I am not engaged with any other insurer or intermediary for sale of Insurance products.
          </label>
        </div>
        <div className="form-check">
          <input className="form-check-input" type="checkbox" id="decl2" {...register('detailsTrue')} />
          <label className="form-check-label text-muted" htmlFor="decl2">
            I hereby declare that the details submitted in this application are true to the best of my knowledge and belief.
          </label>
        </div>
      </div>
    </div>
  );
};

export default MispDocumentsTab;
