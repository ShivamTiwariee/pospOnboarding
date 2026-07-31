import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaUserSlash, FaUnlock, FaExclamationTriangle, FaSearch } from 'react-icons/fa';

export const BlockedUsersManagement = () => {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const loadBlockedUsers = () => {
    setLoading(true);
    API.get('/admin/blocked-users')
      .then(res => {
        setBlockedUsers(res.data);
        setLoading(false);
      })
      .catch(err => {
        setMsg({ text: 'Failed to load blocked users.', type: 'danger' });
        setLoading(false);
      });
  };

  useEffect(() => {
    loadBlockedUsers();
  }, []);

  const handleUnblock = (userId, email) => {
    if (window.Swal) {
      window.Swal.fire({
        title: 'Unblock Account?',
        text: `Are you sure you want to unblock ${email}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, Unblock'
      }).then((result) => {
        if (result.isConfirmed) {
          API.post('/admin/unblock-user', { userId })
            .then(res => {
              window.Swal.fire({
                title: 'Unblocked!',
                text: 'The user account has been successfully unlocked.',
                icon: 'success',
                confirmButtonColor: '#10b981'
              });
              loadBlockedUsers();
            })
            .catch(err => {
              window.Swal.fire({
                title: 'Error',
                text: err.response?.data?.message || 'Failed to unblock user.',
                icon: 'error',
                confirmButtonColor: '#ef4444'
              });
            });
        }
      });
    } else {
      if (window.confirm(`Unblock ${email}?`)) {
        API.post('/admin/unblock-user', { userId })
          .then(() => {
            setMsg({ text: 'User unblocked successfully!', type: 'success' });
            loadBlockedUsers();
          })
          .catch(err => setMsg({ text: 'Failed to unblock user.', type: 'danger' }));
      }
    }
  };

  const filteredUsers = blockedUsers.filter(u => {
    const email = u.email || '';
    const mobile = u.mobile || '';
    const search = searchTerm.toLowerCase();
    return email.toLowerCase().includes(search) || mobile.toLowerCase().includes(search);
  });

  return (
    <div className="container-fluid mt-2 small">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h3 className="fw-bold mb-1 text-dark font-heading">Manage Blocked Users</h3>
          <p className="text-muted mb-0">List of accounts blocked due to 5 consecutive wrong password attempts.</p>
        </div>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type} alert-dismissible fade show`} role="alert">
          {msg.text}
          <button type="button" className="btn-close" onClick={() => setMsg({ text: '', type: '' })}></button>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="card shadow-sm border-0 mb-4 p-3 bg-white rounded">
        <div className="d-flex align-items-center gap-2">
          <div className="input-group input-group-sm w-50">
            <span className="input-group-text bg-light text-muted border-end-0">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search by Email or Mobile Number..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-secondary btn-sm px-3" onClick={loadBlockedUsers}>
            Refresh
          </button>
        </div>
      </div>

      {/* Table grid of blocked users */}
      <div className="card shadow-sm border-0 rounded overflow-hidden">
        <div className="p-3 text-white fw-bold font-heading d-flex align-items-center gap-2" style={{ backgroundColor: '#0b306b', fontSize: '13px' }}>
          <FaUserSlash /> BLOCKED ACCOUNTS LIST
        </div>
        <div className="table-responsive">
          <table className="table table-bordered table-hover text-center mb-0 align-middle">
            <thead className="table-light text-secondary" style={{ fontSize: '11px' }}>
              <tr>
                <th>#</th>
                <th>EMAIL ADDRESS</th>
                <th>MOBILE NUMBER</th>
                <th>ROLE NAME</th>
                <th>FAILED ATTEMPTS</th>
                <th>CURRENT STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '13px' }}>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-4 text-muted">
                    Loading accounts...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-4 text-muted">
                    No blocked accounts found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td className="fw-semibold">{item.email}</td>
                    <td>{item.mobile}</td>
                    <td>
                      <span className="badge bg-secondary">{item.role?.name || 'N/A'}</span>
                    </td>
                    <td>
                      <span className="badge bg-danger px-3 py-1 fw-bold">
                        <FaExclamationTriangle className="me-1" /> {item.loginAttempts}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-warning text-dark px-3 py-1">LOCKED OUT</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-success text-white fw-bold d-inline-flex align-items-center gap-1"
                        onClick={() => handleUnblock(item.id, item.email)}
                      >
                        <FaUnlock /> UNBLOCK
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BlockedUsersManagement;
