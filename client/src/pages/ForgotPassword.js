import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { forgotPasswordApi, verifyResetOtpApi, resetPasswordApi } from '../services/api';
import { FaUser, FaLock, FaKey, FaShieldAlt } from 'react-icons/fa';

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
    <span className="text-muted small" style={{ fontSize: '10px' }}>Credential Reset Desk</span>
  </div>
);

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'otp' | 'reset'
  const [username, setUsername] = useState('');
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    forgotPasswordApi({ username })
      .then(res => {
        setUserId(res.data.userId);
        setStep('otp');
        setMsg('Reset OTP has been sent. Check your email or console log!');
        setLoading(false);
      })
      .catch(error => {
        setErr(error.response?.data?.message || 'Verification failed.');
        setLoading(false);
      });
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    verifyResetOtpApi({ userId, otp })
      .then(() => {
        setStep('reset');
        setMsg('OTP verified successfully. Create your new password.');
        setLoading(false);
      })
      .catch(error => {
        setErr(error.response?.data?.message || 'OTP is invalid or expired.');
        setLoading(false);
      });
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErr('Passwords do not match.');
      return;
    }
    setLoading(true);
    setErr('');
    resetPasswordApi({ userId, otp, password })
      .then(res => {
        setMsg('Password updated successfully! Redirecting...');
        setLoading(false);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      })
      .catch(error => {
        setErr(error.response?.data?.message || 'Reset failed.');
        setLoading(false);
      });
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* Left Side Pane - Toggle back */}
        <div className="auth-left-pane">
          <h4 className="fw-bold font-heading mb-3">
            Remembered credentials?
          </h4>
          <Link to="/login" className="btn btn-outline-light btn-animate px-4 py-2 small fw-semibold text-white">
            BACK TO SIGN IN
          </Link>
        </div>

        {/* Right Side Pane - Form Steps */}
        <div className="auth-right-pane">
          <LogoHeader />
          
          {msg && <div className="alert alert-success py-1 small mb-3">{msg}</div>}
          {err && <div className="alert alert-danger py-1 small mb-3">{err}</div>}

          {step === 'request' && (
            <form onSubmit={handleRequestOtp}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Forgot Password</h6>
                <span className="text-muted small">Enter registered email or mobile number</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaUser className="auth-input-icon" />
                <input 
                  type="text" 
                  className="form-control auth-input auth-input-with-icon" 
                  placeholder="Email or Mobile"
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white" disabled={loading}>
                {loading ? 'Sending OTP...' : 'REQUEST OTP'}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Verify OTP</h6>
                <span className="text-muted small">Enter 6-digit password reset code</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaKey className="auth-input-icon" />
                <input 
                  type="text" 
                  className="form-control auth-input auth-input-with-icon text-center fs-5" 
                  placeholder="6-digit OTP code"
                  value={otp} 
                  onChange={e => setOtp(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white" disabled={loading}>
                {loading ? 'Verifying...' : 'SUBMIT OTP'}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Reset Password</h6>
                <span className="text-muted small">Establish a new secure sign-in key</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaLock className="auth-input-icon" />
                <input 
                  type="password" 
                  className="form-control auth-input auth-input-with-icon" 
                  placeholder="New Password"
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaLock className="auth-input-icon" />
                <input 
                  type="password" 
                  className="form-control auth-input auth-input-with-icon" 
                  placeholder="Confirm New Password"
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="btn btn-success w-100 py-2 fw-semibold text-white" disabled={loading}>
                {loading ? 'Resetting...' : 'CONFIRM RESET'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
