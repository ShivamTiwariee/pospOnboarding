import React, { useState, useEffect } from 'react';
import API, { BASE_URL } from '../../services/api';
import '../admin/Admin.css';

export const ChangeRequests = () => {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ fieldName: 'bankName', newValue: '', reason: '' });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    API.get('/misp/profile').then(res => {
      setProfile(res.data.profile);
    }).catch(err => console.error(err));

    API.get('/change-requests/my').then(res => {
      setRequests(res.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const getCurrentValue = () => {
    if (!profile) return 'N/A';
    if (form.fieldName in profile) {
      return profile[form.fieldName] || 'N/A';
    }
    return 'N/A';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('fieldName', form.fieldName);
    formData.append('oldValue', getCurrentValue());
    formData.append('newValue', form.newValue);
    formData.append('reason', form.reason);
    if (file) {
      formData.append('document', file);
    }

    API.post('/change-requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(() => {
      setMsg('Change request submitted successfully for verification!');
      setForm({ fieldName: 'bankName', newValue: '', reason: '' });
      setFile(null);
      loadData();
      setTimeout(() => setMsg(''), 4000);
    }).catch(err => console.error(err));
  };

  return (
    <div className="w-100 mt-2 small">
      <h4 className="fw-bold mb-1 text-dark font-heading">Change Requests</h4>
      <p className="text-muted small mb-4">Request updates to approved bank, business, or contact details.</p>

      {msg && <div className="alert alert-success py-2 small mb-3">{msg}</div>}

      <div className="row g-4 mb-4">
        {/* Submission Form */}
        <div className="col-md-5">
          <form onSubmit={handleSubmit} className="p-4 border rounded bg-white shadow-sm">
            <h6 className="fw-bold mb-3 font-heading">Submit Request</h6>
            
            <div className="mb-3">
              <label className="form-label mb-1">Field to Update</label>
              <select className="form-select form-select-sm" value={form.fieldName} onChange={e => setForm(p => ({ ...p, fieldName: e.target.value }))}>
                <option value="bankName">Bank Name</option>
                <option value="accountNumber">Account Number</option>
                <option value="ifsc">IFSC Code</option>
                <option value="branch">Bank Branch</option>
                <option value="businessName">Business/Firm Name</option>
                <option value="businessType">Business Type</option>
                <option value="gstNumber">GST Number</option>
                <option value="panNumber">PAN Number</option>
                <option value="vehicleType">Vehicle Segment</option>
                <option value="telNo">Telephone No.</option>
                <option value="dealerCode">Dealer Code</option>
                <option value="dealerPrincipleName">Dealer Principle Name</option>
                <option value="dealerEmail">Dealer Email</option>
                <option value="manufacturerName">Manufacturer Name</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label mb-1">Current Value</label>
              <input type="text" className="form-control form-control-sm bg-light" value={getCurrentValue()} readOnly />
            </div>

            <div className="mb-3">
              <label className="form-label mb-1">New Value</label>
              <input type="text" className="form-control form-control-sm" value={form.newValue} onChange={e => setForm(p => ({ ...p, newValue: e.target.value }))} required />
            </div>

            <div className="mb-3">
              <label className="form-label mb-1">Reason / Remarks</label>
              <textarea rows="3" className="form-control form-control-sm" value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} required />
            </div>

            <div className="mb-4">
              <label className="form-label mb-1">Supporting Document (PDF/Image)</label>
              <input type="file" className="form-control form-control-sm" onChange={e => setFile(e.target.files[0])} />
            </div>

            <button type="submit" className="btn btn-primary text-white w-100 fw-bold">
              SUBMIT UPDATE REQUEST
            </button>
          </form>
        </div>

        {/* Previous Requests list */}
        <div className="col-md-7">
          <div className="p-4 border rounded bg-white shadow-sm h-100">
            <h6 className="fw-bold mb-3 font-heading">Request Status Ledger</h6>
            {loading ? (
              <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-bordered table-sm text-center mb-0 align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Field</th>
                      <th>Old Value</th>
                      <th>New Value</th>
                      <th>Status</th>
                      <th>Document</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(r => (
                      <tr key={r.id}>
                        <td><code>{r.fieldName}</code></td>
                        <td>{r.oldValue}</td>
                        <td className="fw-semibold">{r.newValue}</td>
                        <td>
                          <span className={`badge ${r.status === 'approved' ? 'bg-success' : r.status === 'rejected' ? 'bg-danger' : 'bg-warning'}`}>
                            {r.status.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          {r.documentUrl ? (
                            <a href={`${BASE_URL}/${r.documentUrl.replace(/\\/g, '/')}`} target="_blank" rel="noreferrer" className="text-primary text-decoration-none fw-bold">View</a>
                          ) : (
                            <span className="text-muted">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {requests.length === 0 && (
                      <tr><td colSpan="5" className="text-center text-muted py-4">No requests found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeRequests;
