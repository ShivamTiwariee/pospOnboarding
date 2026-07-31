import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../../services/api';
import { FaGraduationCap, FaCertificate, FaShieldAlt, FaClipboardList, FaAward } from 'react-icons/fa';

export const POSPDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [profile, setProfile] = useState(null);
  const [trainingCompleted, setTrainingCompleted] = useState(false);
  const [passedExam, setPassedExam] = useState(false);

  useEffect(() => {
    API.get('/posp/profile').then(res => {
      setProfile(res.data.profile);
    }).catch(err => console.error(err));

    API.get('/training/progress').then(res => {
      // Check if all 4 modules are completed (mock check)
      const finished = res.data.length > 0 && res.data.every(p => p.isCompleted);
      setTrainingCompleted(finished);
    }).catch(err => console.error(err));

    API.get('/assessment/history').then(res => {
      const passed = res.data.some(attempt => attempt.passed);
      setPassedExam(passed);
    }).catch(err => console.error(err));
  }, []);

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'bg-secondary',
      submitted: 'bg-primary',
      approved: 'bg-success',
      rejected: 'bg-danger',
      referred_back: 'bg-warning text-dark'
    };
    return badges[status] || 'bg-secondary';
  };

  const isDp = user?.roleName === 'DP User';

  const status = profile?.status || 'draft';

  // Render Submitted / Under Review State (Page 29 of PDF)
  if (status === 'submitted' || status === 'pending_verification') {
    return (
      <div className="max-width-800 text-center mt-5 bg-white p-5 border rounded shadow-sm">
        <div className="d-flex flex-column align-items-center mb-3">
          <div className="position-relative mb-2" style={{ width: '80px', height: '80px' }}>
            <div className="position-absolute bg-warning rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '0', left: '26px' }}>🚗</div>
            <div className="position-absolute bg-danger rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '24px', left: '2px' }}>👪</div>
            <div className="position-absolute bg-success rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', top: '24px', right: '2px' }}>❤️</div>
            <div className="position-absolute bg-info rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: '28px', height: '28px', bottom: '0', left: '26px' }}>🏠</div>
          </div>
        </div>
        <h4 className="fw-bold mb-3 font-heading">Application Submitted</h4>
        <div className="alert alert-info py-3 small mb-0">
          {isDp 
            ? 'Your Application for DP ON-boarding is successfully Submitted and the Verification is in process. You will be notified with SMS / E-mail on further proceedings.'
            : 'Your Application for POSP Onboarding is successfully Submitted and the Verification is in process. You will be notified on further proceedings.'
          }
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h3 className="fw-bold mb-0 text-dark font-heading">
            {isDp ? 'Designated Person Portal' : 'Agent Portal'}
          </h3>
          <p className="text-muted small">Manage your onboarding cycle and certifications</p>
        </div>
        <span className={`badge ${getStatusBadge(profile?.status || 'draft')} fs-6 px-3 py-2`}>
          Status: {(profile?.status || 'Draft').toUpperCase()}
        </span>
      </div>

      <div className="row g-4">
        {/* Profile Onboarding Card */}
        <div className="col-md-3">
          <div className="card shadow-sm p-4 border-0 bg-white h-100">
            <FaClipboardList className="fs-1 text-primary mb-3" />
            <h6 className="fw-bold text-dark">1. Registration Profile</h6>
            <p className="text-muted small">Update your personal, address, and banking details.</p>
            <Link to="/posp/wizard" className="btn btn-sm btn-outline-primary mt-auto">Go to Wizard</Link>
          </div>
        </div>

        {/* Training Progress Card */}
        <div className="col-md-3">
          <div className="card shadow-sm p-4 border-0 bg-white h-100">
            <FaGraduationCap className="fs-1 text-success mb-3" />
            <h6 className="fw-bold text-dark">2. Study Center</h6>
            <p className="text-muted small">Access 15 Hours of training modules to qualify for the exam.</p>
            <Link to="/posp/training" className={`btn btn-sm btn-success text-white mt-auto ${profile?.status !== 'approved' ? 'disabled' : ''}`}>
              Start Training
            </Link>
          </div>
        </div>

        {/* Exam Eligibility Card */}
        <div className="col-md-3">
          <div className="card shadow-sm p-4 border-0 bg-white h-100">
            <FaShieldAlt className="fs-1 text-warning mb-3" />
            <h6 className="fw-bold text-dark">3. MCQ Exam Desk</h6>
            <p className="text-muted small">Take the certification exam once training requirements are complete.</p>
            <Link to="/posp/exam" className={`btn btn-sm btn-warning text-white mt-auto ${!trainingCompleted ? 'disabled' : ''}`}>
              Start Exam
            </Link>
          </div>
        </div>

        {/* Certificate Card */}
        <div className="col-md-3">
          <div className="card shadow-sm p-4 border-0 bg-white h-100">
            <FaAward className="fs-1 text-info mb-3" />
            <h6 className="fw-bold text-dark">4. Certificate Hub</h6>
            <p className="text-muted small">Download or email your authorized POSP agent license.</p>
            <Link to="/posp/certificate" className={`btn btn-sm btn-info text-white mt-auto ${!passedExam ? 'disabled' : ''}`}>
              Claim Certificate
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default POSPDashboard;
