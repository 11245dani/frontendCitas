import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center h-screen text-ink/40 font-body text-sm">Cargando...</div>;
  }

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />;
  }

  return <>{children}</>;
}