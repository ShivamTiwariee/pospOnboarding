import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/layouts/DashboardLayout';

// Auth Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOtp from './pages/VerifyOtp';

// POSP Pages
import POSPDashboard from './pages/posp/POSPDashboard';
import POSPRegistrationWizard from './pages/posp/POSPRegistrationWizard';
import TrainingCenter from './pages/posp/TrainingCenter';
import ExamCenter from './pages/posp/ExamCenter';
import CertificatePortal from './pages/posp/CertificatePortal';

// MISP Pages
import MISPDashboard from './pages/misp/MISPDashboard';
import MISPProfileWizard from './pages/misp/MISPProfileWizard';

// DP Pages
import DPDashboard from './pages/dp/DPDashboard';
import DPVerificationDetail from './pages/dp/DPVerificationDetail';
import DPOnboardWizard from './pages/dp/DPOnboardWizard';
import DPUserDashboard from './pages/dp/DPUserDashboard';
import DPRegistrationWizard from './pages/dp/DPRegistrationWizard';
import DPTrainingCenter from './pages/dp/DPTrainingCenter';
import DPExamCenter from './pages/dp/DPExamCenter';
import DPCertificatePortal from './pages/dp/DPCertificatePortal';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMasters from './pages/admin/AdminMasters';
import ReportsHub from './pages/admin/ReportsHub';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import AdminLogin from './pages/admin/AdminLogin';
import BulkWhitelisting from './pages/admin/BulkWhitelisting';
import RmRegister from './pages/admin/RmRegister';
import AdminChangeRequests from './pages/admin/AdminChangeRequests';
import QuestionManagement from './pages/admin/QuestionManagement';
import VideoManagement from './pages/admin/VideoManagement';
import VideoAssessmentManagement from './pages/admin/VideoAssessmentManagement';
import BlockedUsersManagement from './pages/admin/BlockedUsersManagement';
import VideoAssessments from './pages/dp/VideoAssessments';

// MISP Pages
import ChangeRequests from './pages/misp/ChangeRequests';

// Reset Password Page
import ForgotPassword from './pages/ForgotPassword';

export const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public auth paths */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin-login" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dp/onboard" element={<DPOnboardWizard />} />

        {/* POSP Partner routes */}
        <Route path="/posp/*" element={
          <ProtectedRoute allowedRoles={['POSP User']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<POSPDashboard />} />
                <Route path="wizard" element={<POSPRegistrationWizard />} />
                <Route path="training" element={<TrainingCenter />} />
                <Route path="exam" element={<ExamCenter />} />
                <Route path="video-assessments" element={<VideoAssessments />} />
                <Route path="certificate" element={<CertificatePortal />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* MISP Partner routes */}
        <Route path="/misp/*" element={
          <ProtectedRoute allowedRoles={['MISP User']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<MISPDashboard />} />
                <Route path="profile" element={<MISPProfileWizard />} />
                <Route path="change-requests" element={<ChangeRequests />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* DP Candidate Portal routes */}
        <Route path="/dp/*" element={
          <ProtectedRoute allowedRoles={['DP User']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<DPUserDashboard />} />
                <Route path="wizard" element={<DPRegistrationWizard />} />
                <Route path="training" element={<DPTrainingCenter />} />
                <Route path="exam" element={<DPExamCenter />} />
                <Route path="video-assessments" element={<VideoAssessments />} />
                <Route path="certificate" element={<DPCertificatePortal />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Admin Desk routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['Admin', 'Super Admin']}>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="posp-approvals" element={<DPDashboard type="posp" />} />
                <Route path="misp-approvals" element={<DPDashboard type="misp" />} />
                <Route path="bulk-whitelisting" element={<BulkWhitelisting />} />
                <Route path="rm-register" element={<RmRegister />} />
                <Route path="change-requests" element={<AdminChangeRequests />} />
                <Route path="verify" element={<DPDashboard type="posp" />} />
                <Route path="verify/:userId" element={<DPVerificationDetail />} />
                <Route path="masters" element={<AdminMasters />} />
                <Route path="reports" element={<ReportsHub />} />
                <Route path="audit" element={<AuditLogsPage />} />
                <Route path="questions" element={<QuestionManagement />} />
                <Route path="training-videos" element={<VideoManagement />} />
                <Route path="video-assessments" element={<VideoAssessmentManagement />} />
                <Route path="blocked-users" element={<BlockedUsersManagement />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
