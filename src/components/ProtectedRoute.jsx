import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { hasActiveSession } from '../utils/token';

/**
 * Route guard redirecting unauthenticated users to {@code /login}.
 *
 * @author Deepanwitha
 */
export const ProtectedRoute = () => {
  if (!hasActiveSession()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
