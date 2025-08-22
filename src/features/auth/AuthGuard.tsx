// features/auth/AuthGuard.tsx

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/zustand/authStore';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner/LoadingSpinner';

const PROTECTED_PREFIXES = ['/dashboard/admin', '/dashboard/settings'];

export function AuthGuard() {
  // Selecciona sólo lo necesario para evitar renders extras
  const { isAuthenticated, isLoading, role } = useAuthStore(s => ({
    isAuthenticated: s.isAuthenticated,
    isLoading: s.isLoading,
    role: s.user?.role,
  }));
  const location = useLocation();

  // Mientras verificas auth
  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        aria-busy="true"
        aria-live="polite"
      >
        <LoadingSpinner size="lg" label="Verificando sesión..." />
      </div>
    );
  }

  // No autenticado -> login (preserva from)
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Rutas que requieren admin
  const path = location.pathname;
  const needsAdmin = PROTECTED_PREFIXES.some(prefix =>
    path === prefix || path.startsWith(`${prefix}/`)
  );

  if (needsAdmin && role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
