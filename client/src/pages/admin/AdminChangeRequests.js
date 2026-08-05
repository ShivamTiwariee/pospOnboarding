import React, { useState, useEffect } from 'react';
import { BASE_URL, getPendingChangeRequestsApi, verifyChangeRequestApi } from '../../services/api';
import '../admin/Admin.css';

export const AdminChangeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = () => {
    getPendingChangeRequestsApi().then(res => {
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

  const handleAction = (id, action) => {
    verifyChangeRequestApi({
      id,
      action,
      comments: comments[id] || ''
    }).then(res => {
      setMsg(res.data.message);
      loadData();
      setTimeout(() => setMsg(''), 4000);
    }).catch(err => console.error(err));
  };

  return (
    <div className="card shadow-sm border-0 p-4 bg-white rounded">
      <h4 className="fw-bold mb-1 text-dark font-heading">Partner Change Requests</h4>
      <p className="text-muted small mb-4">Review and verify requested changes to partner bank accounts or contact details.</p>

      {msg && <div className="alert alert-success py-2 small mb-3">{msg}</div>}

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : (
        <div className="table-responsive small">
          <table className="table table-bordered table-hover align-middle text-center mb-0">
            <thead className="table-light">
              <tr>
                <th>Partner Name</th>
                <th>Field to Change</th>
                <th>Old Value</th>
                <th>New Value</th>
                <th>Reason</th>
                <th>Supporting Document</th>
                <th>Status</th>
                <th>Auditor Remarks & Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => {
                const partnerName = r.user?.mispProfile?.businessName || r.user?.pospProfile?.fullName || r.user?.email || 'N/A';
                return (
                  <tr key={r.id}>
                    <td className="fw-semibold text-start">{partnerName}</td>
                    <td><code>{r.fieldName}</code></td>
                    <td>{r.oldValue || 'N/A'}</td>
                    <td className="fw-bold text-success">{r.newValue}</td>
                    <td className="text-start">{r.reason}</td>
                    <td>
                      {r.documentUrl ? (
                        <a href={`${BASE_URL}/${r.documentUrl.replace(/\\/g, '/')}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary py-0 px-2 font-heading small">View file</a>
                      ) : (
                        <span className="text-muted">None</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${r.status === 'approved' ? 'bg-success' : r.status === 'rejected' ? 'bg-danger' : 'bg-warning'}`}>
                        {r.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {r.status === 'pending' ? (
                        <div className="d-flex flex-column gap-1">
                          <input 
                            type="text" 
                            placeholder="Add remarks..." 
                            className="form-control form-control-sm"
                            value={comments[r.id] || ''}
                            onChange={e => {
                              const val = e.target.value;
                              setComments(prev => ({ ...prev, [r.id]: val }));
                            }}
                          />
                          <div className="d-flex gap-1 justify-content-center mt-1">
                            <button className="btn btn-sm btn-success text-white py-0 px-2 fw-semibold" onClick={() => handleAction(r.id, 'approve')}>Approve</button>
                            <button className="btn btn-sm btn-danger text-white py-0 px-2 fw-semibold" onClick={() => handleAction(r.id, 'reject')}>Reject</button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted italic">{r.comments || 'No comments'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-4">No change requests awaiting review.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminChangeRequests;
