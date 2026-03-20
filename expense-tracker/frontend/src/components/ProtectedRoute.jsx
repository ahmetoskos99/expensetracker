import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Protected route that redirects to login if not authenticated
 */
function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
