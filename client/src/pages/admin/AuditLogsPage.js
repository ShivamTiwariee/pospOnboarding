import React, { useState, useEffect } from 'react';
import API from '../../services/api';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/audit-logs')
      .then(res => {
        setLogs(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h3 className="fw-bold mb-1 text-dark" style={{ fontFamily: 'Outfit' }}>Audit Logs Timeline</h3>
      <p className="text-muted small">Real-time system operations audit trails and access records</p>

      {loading ? (
        <div className="d-flex align-items-center justify-content-center p-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <div className="card shadow-sm border-0 p-3 bg-white mt-3">
          <div className="table-responsive small">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor ID</th>
                  <th>Action</th>
                  <th>Target Table</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td>{log.userId || 'System'}</td>
                    <td>
                      <span className="badge bg-light text-primary border border-primary-subtle font-monospace">{log.action}</span>
                    </td>
                    <td>{log.entity || 'N/A'}</td>
                    <td>{log.ipAddress || '127.0.0.1'}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted">No audit trails found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
