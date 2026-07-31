import React, { useState } from 'react';
import './Admin.css';

export const RoinetStatus = () => {
  const [syncs] = useState([
    { id: 1, agentId: 'RN8852', name: 'NIMISHA J VADAKKAN', date: '2026-07-16 11:24', status: 'Success', response: 'Synced Successfully' },
    { id: 2, agentId: 'RN9011', name: 'MANJOT', date: '2026-07-16 10:15', status: 'Success', response: 'Synced Successfully' },
    { id: 3, agentId: 'RN6204', name: 'MANAS KUMAR MALIK', date: '2026-07-15 15:43', status: 'Pending', response: 'API Callback Awaited' }
  ]);

  return (
    <div className="card shadow-sm border-0 p-4 bg-white rounded">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1 text-dark font-heading">ROINET Integration Desk</h4>
          <p className="text-muted small mb-0">Monitor real-time agent whitelisting sync status with ROINET</p>
        </div>
        <div className="badge bg-success px-3 py-2 fs-6">API: ACTIVE</div>
      </div>

      <div className="row g-4 mb-4 text-center">
        <div className="col-md-4">
          <div className="p-3 border rounded bg-light">
            <div className="text-muted small">Total Synced</div>
            <h3 className="fw-bold mt-1 text-dark">11,540</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 border rounded bg-light">
            <div className="text-muted small">Sync Success Rate</div>
            <h3 className="fw-bold mt-1 text-success">99.4%</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 border rounded bg-light">
            <div className="text-muted small">Pending Verification</div>
            <h3 className="fw-bold mt-1 text-warning">59</h3>
          </div>
        </div>
      </div>

      <h5 className="fw-bold text-dark mb-3">Recent Sync Transactions</h5>
      <div className="table-responsive small">
        <table className="table table-bordered table-hover align-middle mb-0 text-center">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Agent ID</th>
              <th>Agent Name</th>
              <th>Sync Date</th>
              <th>Status</th>
              <th>Response Message</th>
            </tr>
          </thead>
          <tbody>
            {syncs.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td><strong>{s.agentId}</strong></td>
                <td className="text-start">{s.name}</td>
                <td>{s.date}</td>
                <td>
                  <span className={`badge ${s.status === 'Success' ? 'bg-success' : 'bg-warning'}`}>
                    {s.status}
                  </span>
                </td>
                <td className="text-start">{s.response}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RoinetStatus;
