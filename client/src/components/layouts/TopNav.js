import React from 'react';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { FaBell, FaUserCircle, FaSignOutAlt } from 'react-icons/fa';

export const TopNav = ({ user }) => {
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <header className="header-nav d-flex align-items-center justify-content-between px-4 w-100 shadow-sm">
      <div className="d-flex align-items-center gap-2">
        <h5 className="mb-0 fw-semibold text-dark">Portal Desk</h5>
        <span className="badge bg-light text-primary border border-primary-subtle px-2 py-1">
          {user?.roleName || 'Guest'}
        </span>
      </div>

      <div className="d-flex align-items-center gap-4">
        {/* Simple Notification Bell */}
        <div className="position-relative cursor-pointer">
          <FaBell className="fs-5 text-secondary" />
          <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
            <span className="visually-hidden">New alerts</span>
          </span>
        </div>

        <div className="d-flex align-items-center gap-2">
          <FaUserCircle className="fs-3 text-primary" />
          <div className="d-none d-md-block text-start me-2">
            <div className="small fw-semibold text-dark lh-sm">{user?.email?.split('@')[0]}</div>
            <div className="text-muted header-user-email">{user?.email}</div>
          </div>
        </div>

        <button 
          onClick={handleLogout} 
          className="btn btn-link text-uppercase text-dark font-heading fw-bold text-decoration-none small border-start ps-3 py-1 ms-2"
          style={{ fontSize: '12px', letterSpacing: '0.5px' }}
        >
          LOGOUT
        </button>
      </div>
    </header>
  );
};

export default TopNav;
