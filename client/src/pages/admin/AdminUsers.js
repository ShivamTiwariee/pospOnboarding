import React, { useState, useEffect } from 'react';
import { getAdminUsersApi, downloadUserDocsZipApi } from '../../services/api';
import { FaUserShield, FaDownload, FaUser } from 'react-icons/fa';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminUsersApi()
      .then(res => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleDownloadZip = (uId) => {
    downloadUserDocsZipApi(uId)
      .then(res => {
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `user-${uId}-documents.pdf`);
        document.body.appendChild(link);
        link.click();
      })
      .catch(err => console.error(err));
  };

  return (
    <div>
      <h3 className="fw-bold mb-1 text-dark font-heading">Portal Users Management</h3>
      <p className="text-muted small">Manage user access configurations and download onboarding archives</p>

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
                  <th>ID</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Profile Name</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.email}</td>
                    <td>{u.mobile}</td>
                    <td>
                      <span className="badge bg-light text-dark border">{u.role?.name}</span>
                    </td>
                    <td>
                      {u.pospProfile?.fullName || u.mispProfile?.businessName || 'N/A'}
                    </td>
                    <td>
                      <span className={`badge ${u.status === 'active' ? 'bg-success' : 'bg-warning text-dark'} small`}>
                        {u.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1" onClick={() => handleDownloadZip(u.id)}>
                        <FaDownload /> Docs Summary
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
