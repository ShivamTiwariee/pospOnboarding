import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.roleName)) {
    // Redirect role mismatch to their home pages
    if (user?.roleName === 'POSP User') return <Navigate to="/posp/dashboard" replace />;
    if (user?.roleName === 'MISP User') return <Navigate to="/misp/dashboard" replace />;
    if (user?.roleName === 'DP User') return <Navigate to="/dp/dashboard" replace />;
    if (user?.roleName === 'Admin' || user?.roleName === 'Super Admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
