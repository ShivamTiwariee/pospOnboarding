import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../redux/slices/authSlice';
import { FaUser, FaLock, FaShieldAlt } from 'react-icons/fa';
import { encryptPayload, decryptPayload } from '../services/api';
import './Login.css';

const LogoHeader = ({ isDpMode }) => (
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
    <span className="text-muted small" style={{ fontSize: '10px' }}>
      {isDpMode ? 'DP Registration, Training & Certification' : 'Motor insurance service provider portal'}
    </span>
  </div>
);

export const Login = () => {
  const [isDpMode, setIsDpMode] = useState(false);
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
      if (user.roleName === 'POSP User') navigate('/posp/dashboard');
      else if (user.roleName === 'DP User') navigate('/dp/dashboard');
      else if (user.roleName === 'MISP User') navigate('/misp/dashboard');
      else navigate('/admin/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const runTest = async () => {
      try {
        const testData = { hello: "world" };
        const enc = await encryptPayload(testData);
        const dec = await decryptPayload(enc);
        if (!dec || dec.hello !== "world") {
          throw new Error("Decrypted data does not match original!");
        }
        console.log("SubtleCrypto Diagnostic: OK");
      } catch (err) {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'SubtleCrypto Diagnostic Failed',
            text: 'Web Crypto API check failed: ' + err.message,
            footer: 'Stack: ' + err.stack,
            confirmButtonColor: '#d33'
          });
        }
      }
    };
    runTest();
  }, []);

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
        {/* Left Side Pane - Matching PDF Toggle */}
        <div className="auth-left-pane">
          <h4 className="fw-bold font-heading mb-3">
            {isDpMode ? 'Are you looking for MISP Login?' : 'Are you looking for DP Login?'}
          </h4>
          <button type="button" className="btn btn-outline-light btn-animate px-4 py-2 small fw-semibold text-white" onClick={() => { setIsDpMode(!isDpMode); dispatch(clearError()); }}>
            SIGN IN / SIGN UP
          </button>
        </div>

        {/* Right Side Pane - Form fields */}
        <form onSubmit={handleSubmit} className="auth-right-pane">
          <LogoHeader isDpMode={isDpMode} />

          <div className="text-center mb-3">
            <h6 className="fw-bold font-heading text-dark mb-1">Login into account</h6>
            <span className="text-muted small">Use your credentials to access your account</span>
          </div>

          <div className="mb-3 auth-icon-input-wrapper">
            <FaUser className="auth-input-icon" />
            <input type="text" className="form-control auth-input auth-input-with-icon" placeholder={isDpMode ? "Registered Mobile Number" : "Registered Email or Mobile"} value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          <div className="mb-3 auth-icon-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input type="password" className="form-control auth-input auth-input-with-icon" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <div className="d-flex align-items-center justify-content-between mb-4 small">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="rememberMe" />
              <label className="form-check-label text-muted" htmlFor="rememberMe">Remember me</label>
            </div>
            <Link to="/forgot-password" className="text-primary text-decoration-none fw-semibold">Forgot password?</Link>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white" disabled={loading}>
            {loading ? 'Signing in...' : 'SIGN IN'}
          </button>

          {!isDpMode && (
            <div className="mt-3 text-center small">
              <span className="text-muted">Don't have an account yet? </span>
              <Link to="/signup" className="text-primary fw-semibold text-decoration-none">Sign Up</Link>
            </div>
          )}        </form>
      </div>
    </div>
  );
};

export default Login;
