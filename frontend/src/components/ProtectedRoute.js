import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, hasRole, user, loading, isInitialized } = useAuth();
  const location = useLocation();

  // Wait for auth to initialize before checking
  if (!isInitialized || loading) {
    return <LoadingSpinner />;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If role is required and user doesn't have it, redirect to home
  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to="/" replace />;
  }

  // If NGO is not verified, show verification message
  if (user?.role === 'ngo' && !user?.verified && requiredRole === 'ngo') {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="alert alert-warning">
          <h3>Account Verification Required</h3>
          <p>
            Your NGO account is pending verification. Please wait for admin approval 
            before accessing the dashboard features.
          </p>
          <p>
            If you have questions, please contact us at{' '}
            <a href="mailto:admin@ecodonate.com">admin@ecodonate.com</a>
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;