import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../../redux/slices/authSlice';
import { FaUser, FaLock, FaShieldAlt } from 'react-icons/fa';

const LogoHeader = () => (
  <div className="d-flex flex-column align-items-center mb-4 text-center">
    <div 
      className="d-flex align-items-center justify-content-center mb-2 shadow-sm" 
      style={{ 
        width: '60px', 
        height: '60px', 
        borderRadius: '16px', 
        background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
      }}
    >
      <FaShieldAlt style={{ fontSize: '28px', color: '#ffffff' }} />
    </div>
    <h5 className="fw-bold text-dark font-heading mb-0 small">Shivam Insurance Broker</h5>
    <span className="text-muted small" style={{ fontSize: '10px' }}>Admin Onboarding & Verification Desk</span>
  </div>
);

export const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.roleName === 'Admin' || user.roleName === 'Super Admin') {
        navigate('/admin/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ username, password })).unwrap()
      .catch((err) => {
        if (window.Swal) {
          if (err.isNotRegistered) {
            window.Swal.fire({
              icon: 'error',
              title: 'Not Registered 🚫',
              text: err.message || 'Your email/mobile has not been registered. Please Sign Up first.',
              confirmButtonColor: '#ef4444'
            });
          } else if (err.isBlocked) {
            window.Swal.fire({
              icon: 'error',
              title: 'Account Blocked 🔒',
              text: err.message || 'Your account is blocked due to 5 consecutive failed login attempts. Please contact Admin to unblock.',
              confirmButtonColor: '#ef4444'
            });
          } else if (err.loginAttempts) {
            window.Swal.fire({
              icon: 'warning',
              title: 'Wrong Password ⚠️',
              text: err.message || `Wrong Password. You have made ${err.loginAttempts} wrong attempts.`,
              confirmButtonColor: '#f59e0b'
            });
          } else {
            window.Swal.fire({
              icon: 'error',
              title: 'Login Failed',
              text: err.message || 'Invalid email/mobile or password.',
              confirmButtonColor: '#d33'
            });
          }
        }
      });
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* Left Side Pane - Matching Login toggle */}
        <div className="auth-left-pane">
          <h4 className="fw-bold font-heading mb-3">
            Looking for Candidate Login?
          </h4>
          <Link to="/login" className="btn btn-outline-light btn-animate px-4 py-2 small fw-semibold text-white">
            SIGN IN / SIGN UP
          </Link>
        </div>

        {/* Right Side Pane - Admin Form */}
        <form onSubmit={handleSubmit} className="auth-right-pane">
          <LogoHeader />

          <div className="text-center mb-3">
            <h6 className="fw-bold font-heading text-dark mb-1">Admin Portal Access</h6>
            <span className="text-muted small">Please enter your administrative credentials</span>
          </div>

          <div className="mb-3 auth-icon-input-wrapper">
            <FaUser className="auth-input-icon" />
            <input 
              type="text" 
              className="form-control auth-input auth-input-with-icon" 
              placeholder="Username / Email"
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
          </div>

          <div className="mb-3 auth-icon-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input 
              type="password" 
              className="form-control auth-input auth-input-with-icon" 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white" disabled={loading}>
            {loading ? 'Signing in...' : 'SIGN IN'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
