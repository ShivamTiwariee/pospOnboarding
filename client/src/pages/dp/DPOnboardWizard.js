import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import { FaPhone, FaLock } from 'react-icons/fa';
import './DPOnboardWizard.css';

const LogoHeader = () => (
  <div className="d-flex flex-column align-items-center mb-4 text-center">
    <div className="position-relative mb-2" style={{ width: '80px', height: '80px' }}>
      <div className="position-absolute bg-warning rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '0', left: '26px' }}>🚗</div>
      <div className="position-absolute bg-danger rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '24px', left: '2px' }}>👪</div>
      <div className="position-absolute bg-success rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '24px', right: '2px' }}>❤️</div>
      <div className="position-absolute bg-info rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', bottom: '0', left: '26px' }}>🏠</div>
    </div>
    <h5 className="fw-bold text-dark font-heading mb-0 small">Global India Insurance Brokers</h5>
    <span className="text-muted small" style={{ fontSize: '10px' }}>DP Registration, Training & Certification</span>
  </div>
);

export const DPOnboardWizard = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [stage, setStage] = useState(0); // 0: Mobile check, 1: OTP verification, 2: Password config
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleValidateMobile = (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    API.post('/auth/dp/validate', { mobile })
      .then(res => {
        setUserId(res.data.userId);
        setStage(1); // Open OTP popup
      })
      .catch(err => setError(err.response?.data?.message || 'Verification failed'));
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    if (!otp) return;
    // Advance to password configuration stage
    setStage(2);
  };

  const handleSetupPassword = (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    API.post('/auth/dp/setup-password', { userId, otp, password })
      .then(() => {
        setMsg('Password setup successful! Redirecting to Sign In...');
        setTimeout(() => navigate('/login'), 2000);
      })
      .catch(err => setError(err.response?.data?.message || 'Activation failed'));
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* Left Side Pane - Page 22 */}
        <div className="auth-left-pane">
          <p className="fw-bold small lh-base px-3 mb-4 text-center border rounded p-3 bg-white bg-opacity-10">
            Use Mobile number used in DP Tab while registering for MISP
          </p>
          <span className="small text-white-50 mb-2">Are you looking for MISP Login?</span>
          <Link to="/login" className="btn btn-outline-light btn-animate px-4 py-2 small fw-semibold text-white">SIGN IN / SIGN UP</Link>
        </div>

        {/* Right Side Pane - Form fields */}
        <div className="auth-right-pane">
          <LogoHeader />
          {error && <div className="alert alert-danger py-1 small">{error}</div>}
          {msg && <div className="alert alert-success py-1 small">{msg}</div>}

          {stage <= 1 ? (
            <form onSubmit={handleValidateMobile}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Login your account</h6>
                <span className="text-muted small">Lets get you on board</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaPhone className="auth-input-icon" />
                <input type="text" className="form-control auth-input auth-input-with-icon" placeholder="Enter DP Mobile number" value={mobile} onChange={e => setMobile(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white">VALIDATE</button>
            </form>
          ) : (
            <form onSubmit={handleSetupPassword}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Create New Password</h6>
                <span className="text-muted small">Configure password for your Designated Person login</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaLock className="auth-input-icon" />
                <input type="password" className="form-control auth-input auth-input-with-icon" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaLock className="auth-input-icon" />
                <input type="password" className="form-control auth-input auth-input-with-icon" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white">SUBMIT</button>
            </form>
          )}
        </div>
      </div>

      {/* Stage 1: OTP Verification Popup Modal (Page 23) */}
      {stage === 1 && (
        <div className="otp-overlay">
          <div className="otp-modal p-4">
            <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
              <h6 className="fw-bold mb-0 text-dark font-heading">Enter your OTP password</h6>
              <button type="button" className="btn-close btn-sm" onClick={() => setStage(0)}></button>
            </div>
            <form onSubmit={handleVerifyOtp}>
              <div className="mb-3">
                <input type="text" className="form-control text-center fs-5 py-2 font-heading" placeholder="6-digit OTP code" value={otp} onChange={e => setOtp(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-success w-100 py-2 text-white fw-semibold">Submit OTP</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DPOnboardWizard;
