import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import API from '../../services/api';
import { 
  FaThLarge, FaUserCheck, FaBookOpen, FaAward, FaFileAlt, 
  FaBuilding, FaClipboardList, FaCogs, FaSignOutAlt 
} from 'react-icons/fa';
import '../../pages/admin/Admin.css';

export const Sidebar = ({ roleName }) => {
  const dispatch = useDispatch();
  const [dashboardOpen, setDashboardOpen] = useState(true);
  const [mispName, setMispName] = useState('');
  const isAdmin = roleName === 'Admin' || roleName === 'Super Admin';

  useEffect(() => {
    if (roleName === 'MISP User') {
      API.get('/misp/profile')
        .then(res => {
          if (res.data.profile) {
            setMispName(res.data.profile.businessName || 'MISP PARTNER');
          }
        })
        .catch(err => console.error(err));
    }
  }, [roleName]);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div 
      className={isAdmin ? 'admin-sidebar d-flex flex-column justify-content-between pb-3' : 'sidebar d-flex flex-column justify-content-between p-3'}
      style={{ width: '310px', minWidth: '310px', flex: '0 0 310px' }}
    >
      <div>
        {isAdmin ? (
          <div className="admin-sidebar-logo d-flex align-items-center gap-2 mb-3">
            <div className="bg-primary rounded p-2 text-white font-weight-bold" style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>IP</div>
            <span className="fs-6 fw-bold font-heading text-white">InsurePortal</span>
          </div>
        ) : roleName === 'MISP User' ? (
          <div className="border-bottom border-secondary pb-3 mb-4 text-white">
            <div className="d-flex align-items-center gap-2 mb-3 px-2 py-1">
              <div className="bg-primary rounded p-2 text-white font-weight-bold">IP</div>
              <span className="fs-5 fw-bold font-heading text-white">InsurePortal</span>
            </div>
            <div className="px-2 small fw-bold text-uppercase text-truncate" style={{ fontSize: '11.5px', color: '#38bdf8' }}>
              {mispName || 'SCORPIO MOTORS PVT LTD - TEST'}
            </div>
          </div>
        ) : (
          <div className="d-flex align-items-center gap-2 mb-4 px-2 py-1">
            <div className="bg-primary rounded p-2 text-white font-weight-bold">IP</div>
            <span className="fs-5 fw-bold font-heading text-white">InsurePortal</span>
          </div>
        )}

        <nav className="nav flex-column gap-1">
          {/* POSP Candidate Navigation */}
          {roleName === 'POSP User' && (
            <>
              <NavLink to="/posp/dashboard" className="nav-link"><FaThLarge /> Dashboard</NavLink>
              <NavLink to="/posp/wizard" className="nav-link"><FaClipboardList /> Registration</NavLink>
              <NavLink to="/posp/training" className="nav-link"><FaBookOpen /> Training Center</NavLink>
              <NavLink to="/posp/exam" className="nav-link"><FaUserCheck /> Exam Center</NavLink>
              <NavLink to="/posp/video-assessments" className="nav-link"><FaBookOpen /> Video MCQ Exam</NavLink>
              <NavLink to="/posp/certificate" className="nav-link"><FaAward /> Certificate</NavLink>
            </>
          )}

          {/* DP Candidate Navigation */}
          {roleName === 'DP User' && (
            <>
              <NavLink to="/dp/dashboard" className="nav-link"><FaThLarge /> Dashboard</NavLink>
              <NavLink to="/dp/wizard" className="nav-link"><FaClipboardList /> Registration</NavLink>
              <NavLink to="/dp/training" className="nav-link"><FaBookOpen /> Training Center</NavLink>
              <NavLink to="/dp/exam" className="nav-link"><FaUserCheck /> Exam Center</NavLink>
              <NavLink to="/dp/video-assessments" className="nav-link"><FaBookOpen /> Video MCQ Exam</NavLink>
              <NavLink to="/dp/certificate" className="nav-link"><FaAward /> Certificate</NavLink>
            </>
          )}

          {/* MISP Navigation */}
          {roleName === 'MISP User' && (
            <>
              <NavLink to="/misp/dashboard" className="nav-link"><FaThLarge /> Dashboard</NavLink>
              <NavLink to="/misp/profile" className="nav-link"><FaUserCheck /> Add Designated Person</NavLink>
              <NavLink to="/misp/change-requests" className="nav-link"><FaClipboardList /> Change Requests</NavLink>
            </>
          )}

          {isAdmin && (
            <>
              <div 
                className="nav-link text-white d-flex justify-content-between align-items-center cursor-pointer" 
                onClick={() => setDashboardOpen(!dashboardOpen)} 
                style={{ cursor: 'pointer', userSelect: 'none' }}
              >
                <span><FaThLarge /> Dashboard</span>
                <span style={{ fontSize: '10px' }}>{dashboardOpen ? '▼' : '▶'}</span>
              </div>
              {dashboardOpen && (
                <div className="admin-submenu d-flex flex-column gap-1">
                  <NavLink to="/admin/dashboard" className="nav-link">Home</NavLink>
                  <NavLink to="/admin/bulk-whitelisting" className="nav-link">Bulk Whitelisting</NavLink>
                  <NavLink to="/admin/posp-approvals" className="nav-link">POSP Approvals</NavLink>
                  <NavLink to="/admin/misp-approvals" className="nav-link">MISP Approvals</NavLink>
                </div>
              )}
              <NavLink to="/admin/reports" className="nav-link"><FaFileAlt /> Reports</NavLink>
              <NavLink to="/admin/rm-register" className="nav-link"><FaBuilding /> Rm Register</NavLink>
              <NavLink to="/admin/change-requests" className="nav-link"><FaClipboardList /> Change Requests</NavLink>
              <NavLink to="/admin/users" className="nav-link"><FaCogs /> Password Management</NavLink>
              <NavLink to="/admin/questions" className="nav-link"><FaBookOpen /> Manage Questions</NavLink>
              <NavLink to="/admin/training-videos" className="nav-link"><FaBookOpen /> Manage Videos</NavLink>
              <NavLink to="/admin/video-assessments" className="nav-link"><FaBookOpen /> Manage Video MCQs</NavLink>
              <NavLink to="/admin/blocked-users" className="nav-link"><FaCogs /> Blocked Users</NavLink>
            </>
          )}
        </nav>
      </div>

      <button className={isAdmin ? 'btn btn-link text-danger w-100 d-flex align-items-center justify-content-center gap-2 mt-auto text-decoration-none' : 'btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 mt-auto'} onClick={handleLogout}>
        <FaSignOutAlt /> Sign Out
      </button>
    </div>
  );
};

export default Sidebar;
