import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { hasActiveSession } from '../utils/token';

/**
 * Route guard redirecting authenticated users away from public auth views to {@code /dashboard}.
 *
 * @author Deepanwitha
 */
export const PublicOnlyRoute = () => {
  if (hasActiveSession()) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
};

export default PublicOnlyRoute;
