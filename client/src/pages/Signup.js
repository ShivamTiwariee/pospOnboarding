import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { signupUser, verifyOtpCode, clearError } from '../redux/slices/authSlice';
import { FaUser, FaEnvelope, FaPhone, FaLock, FaTimes, FaShieldAlt } from 'react-icons/fa';
import './Signup.css';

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
    <span className="text-muted small" style={{ fontSize: '10px' }}>Motor insurance service provider portal</span>
  </div>
);

export const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, signupSuccess, pendingUserId } = useSelector((state) => state.auth);

  const [step, setStep] = useState('validate'); // 'validate' | 'register'
  const [mobile, setMobile] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [otp, setOtp] = useState('');
  const [localErr, setLocalErr] = useState('');

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const handleValidateMobile = (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(mobile)) {
      setLocalErr('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLocalErr('');
    setStep('register');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setLocalErr('Passwords do not match.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setLocalErr('Please enter a valid email address.');
      return;
    }
    setLocalErr('');
    dispatch(signupUser({
      email: form.email,
      mobile,
      password: form.password,
      roleName: 'MISP User',
      fullName: form.fullName
    }));
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (!otp) return;
    dispatch(verifyOtpCode({ userId: pendingUserId, otp }))
      .then((res) => {
        if (!res.error) navigate('/login');
      });
  };

  return (
    <div className="auth-page-container">
      <div className="auth-split-card">
        {/* Left Side Pane - Page 3 / 4 */}
        <div className="auth-left-pane">
          <h4 className="fw-bold font-heading mb-3">Are you looking for DP Login?</h4>
          <Link to="/dp/onboard" className="btn btn-outline-light btn-animate px-4 py-2 small fw-semibold text-white">SIGN IN / SIGN UP</Link>
        </div>

        {/* Right Side Pane - Forms */}
        <div className="auth-right-pane">
          <LogoHeader />
          {error && <div className="alert alert-danger py-1 small">{error}</div>}
          {localErr && <div className="alert alert-danger py-1 small">{localErr}</div>}

          {step === 'validate' ? (
            <form onSubmit={handleValidateMobile}>
              <div className="text-center mb-3">
                <h6 className="fw-bold font-heading text-dark mb-1">Create your account</h6>
                <span className="text-muted small">Lets get you on board</span>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaPhone className="auth-input-icon" />
                <input type="text" className="form-control auth-input auth-input-with-icon" placeholder="Enter Mobile number" value={mobile} onChange={e => setMobile(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white">VALIDATE</button>
              <div className="mt-3 text-center small"><span className="text-muted">Already have an account? </span><Link to="/login" className="text-primary fw-semibold text-decoration-none">Sign in</Link></div>
            </form>
          ) : (
            <form onSubmit={handleSignup}>
              <div className="row g-2 mb-3">
                <div className="col-md-6 auth-icon-input-wrapper">
                  <FaUser className="auth-input-icon" />
                  <input type="text" className="form-control auth-input auth-input-with-icon" placeholder="Full Name" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required />
                </div>
                <div className="col-md-6 auth-icon-input-wrapper">
                  <FaEnvelope className="auth-input-icon" />
                  <input type="email" className="form-control auth-input auth-input-with-icon" placeholder="Email Address" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
              </div>
              <div className="mb-3 auth-icon-input-wrapper">
                <FaPhone className="auth-input-icon" />
                <input type="text" className="form-control auth-input auth-input-with-icon bg-light" value={mobile} disabled />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-md-6 auth-icon-input-wrapper">
                  <FaLock className="auth-input-icon" />
                  <input type="password" className="form-control auth-input auth-input-with-icon" placeholder="Password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                </div>
                <div className="col-md-6 auth-icon-input-wrapper">
                  <FaLock className="auth-input-icon" />
                  <input type="password" className="form-control auth-input auth-input-with-icon" placeholder="Confirm password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold text-white" disabled={loading}>
                {loading ? 'Creating account...' : 'SIGN UP'}
              </button>
              <div className="mt-3 text-center small"><span className="text-muted">Already have an account? </span><Link to="/login" className="text-primary fw-semibold text-decoration-none">Sign in</Link></div>
            </form>
          )}
        </div>
      </div>

      {/* Step 3: OTP Verification Popup Modal (Page 5) */}
      {signupSuccess && pendingUserId && (
        <div className="otp-overlay">
          <div className="otp-modal p-4">
            <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
              <h6 className="fw-bold mb-0 text-dark font-heading">Enter your OTP password</h6>
              <button type="button" className="btn-close btn-sm" onClick={() => window.location.reload()}></button>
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

export default Signup;
