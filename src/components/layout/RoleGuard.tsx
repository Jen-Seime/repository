import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate, useLocation } from '../../lib/router';
import type { UserRole } from '../../types/api.types';

function getHomePathForRole(role: UserRole | null): string {
  if (role === 'kepala_perpustakaan' || role === 'super_admin') {
    return '/dashboard';
  }
  return '/repository';
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={getHomePathForRole(role)} replace />;
  }

  return <>{children}</>;
}

export function RootRedirect() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getHomePathForRole(role)} replace />;
}
