import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyOtpCode, clearError } from '../redux/slices/authSlice';

export const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const userId = location.state?.userId || useSelector((state) => state.auth.pendingUserId);
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
    if (!userId) {
      navigate('/signup');
    }
  }, [userId, dispatch, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length === 6) {
      dispatch(verifyOtpCode({ userId, otp }));
    }
  };

  return (
    <div className="auth-page-container">
      <div className="card shadow-lg border-0 p-4 bg-white auth-card">
        <div className="card-body text-center">
          <h3 className="fw-bold mb-1 text-primary" style={{ fontFamily: 'Outfit' }}>Verify Email</h3>
          <p className="text-muted mb-4 small text-wrap">We have sent a 6-digit OTP code to your registered email address</p>

          {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="text-start">
            <div className="mb-4">
              <label className="form-label text-secondary small fw-semibold">One-Time Password (OTP)</label>
              <input type="text" maxLength="6" className="form-control auth-input text-center fs-4 letter-spacing-2" placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} required />
            </div>

            <button type="submit" className="btn btn-primary w-100 btn-animate fw-semibold text-white py-2" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="small text-muted">Did not receive email? </span>
            <span className="small text-primary cursor-pointer fw-semibold" onClick={() => navigate('/signup')}>Resend Signup</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
