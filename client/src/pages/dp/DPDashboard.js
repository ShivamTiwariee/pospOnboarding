import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import '../admin/Admin.css';

export const DPDashboard = ({ type = 'posp' }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    API.get('/admin/users')
      .then(res => {
        // Filter users based on the active desk type
        let filteredList = [];
        if (type === 'misp') {
          filteredList = res.data.filter(u => u.role?.name === 'MISP User');
        } else {
          filteredList = res.data.filter(u => u.role?.name === 'POSP User' || u.role?.name === 'DP User');
        }
        setUsers(filteredList);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [type]);

  // Filter users based on search query
  const filteredUsers = users.filter(u => {
    const name = type === 'misp' 
      ? (u.mispProfile?.businessName || 'N/A') 
      : (u.pospProfile?.fullName || 'N/A');
    const email = u.email || '';
    const mobile = u.mobile || '';
    const category = type === 'misp'
      ? (u.mispProfile?.businessType || 'MISP Partner')
      : (u.pospProfile?.type || 'POSP (SELF)');
    const query = search.toLowerCase();
    return (
      name.toLowerCase().includes(query) ||
      email.toLowerCase().includes(query) ||
      mobile.includes(query) ||
      category.toLowerCase().includes(query) ||
      u.id.toString().includes(query)
    );
  });

  // Paginated users
  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getStatusBadge = (user) => {
    const status = user.status;
    if (status === 'active' || status === 'approved') {
      return <button className="btn btn-sm btn-success text-white px-3 py-1 font-heading" style={{ fontSize: '12px', minWidth: '100px' }}>Approved</button>;
    }
    if (status === 'referred_back') {
      return <button className="btn btn-sm btn-warning text-white px-3 py-1 font-heading" style={{ fontSize: '12px', minWidth: '100px' }}>Referred Back</button>;
    }
    if (status === 'rejected') {
      return <button className="btn btn-sm btn-danger text-white px-3 py-1 font-heading" style={{ fontSize: '12px', minWidth: '100px' }}>Rejected</button>;
    }
    return <button className="btn btn-sm btn-info text-white px-3 py-1 font-heading" style={{ fontSize: '12px', minWidth: '100px', backgroundColor: '#5c9df5', borderColor: '#5c9df5' }}>Pending</button>;
  };

  return (
    <div className="card shadow-sm border-0 p-4 bg-white rounded">
      <h4 className="fw-bold mb-4 text-dark font-heading">
        {type === 'misp' ? 'MISP - Pending' : 'POSP - Pending'}
      </h4>

      {loading ? (
        <div className="d-flex align-items-center justify-content-center p-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <div>
          {/* Controls Bar */}
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3 small">
            <div className="d-flex align-items-center gap-2">
              <span>Show</span>
              <select 
                className="form-select form-select-sm" 
                style={{ width: '80px' }} 
                value={pageSize} 
                onChange={e => { setPageSize(parseInt(e.target.value, 10)); setCurrentPage(1); }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>entries</span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span>Search:</span>
              <input 
                type="search" 
                className="form-control form-control-sm" 
                style={{ width: '220px' }} 
                value={search} 
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} 
              />
            </div>
          </div>

          {/* Data Table */}
          <div className="table-responsive small">
            <table className="table table-bordered table-hover align-middle mb-0 text-center">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Mobile</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map(u => (
                  <tr 
                    key={u.id} 
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/admin/verify/${u.id}`)}
                  >
                    <td>{15000 + u.id}</td>
                    <td className="text-start fw-semibold">
                      {type === 'misp' 
                        ? (u.mispProfile?.businessName || u.email.split('@')[0].toUpperCase()) 
                        : (u.pospProfile?.fullName || u.email.split('@')[0].toUpperCase())}
                    </td>
                    <td className="text-start">{u.email}</td>
                    <td>
                      {type === 'misp' 
                        ? (u.mispProfile?.businessType || 'MISP Partner') 
                        : (u.pospProfile?.type || 'POSP (SELF)')}
                    </td>
                    <td>{u.mobile}</td>
                    <td onClick={(e) => e.stopPropagation()}>{getStatusBadge(u)}</td>
                  </tr>
                ))}
                {paginatedUsers.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">No matching records found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="d-flex justify-content-between align-items-center mt-3 small">
            <div>
              Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} entries
            </div>
            <div className="d-flex gap-1">
              <button 
                className="btn btn-sm btn-outline-secondary" 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                Previous
              </button>
              <span className="btn btn-sm btn-primary text-white px-3">{currentPage}</span>
              <button 
                className="btn btn-sm btn-outline-secondary" 
                disabled={currentPage === totalPages} 
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DPDashboard;
