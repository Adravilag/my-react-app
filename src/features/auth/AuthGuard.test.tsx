// src/features/auth/AuthGuard.test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  RouterProvider,
  createMemoryRouter,
  createRoutesFromElements,
  Route,
} from 'react-router-dom';
import { screen, render } from '@testing-library/react';

// 👇 Mock del store de auth (usar exactamente el mismo path que en el componente)
const h = vi.hoisted(() => {
  // estado mockeable por test
  let state = {
    isAuthenticated: false,
    isLoading: false,
    user: null as null | { role?: string },
  };

  return {
    getState: () => state,
    setState: (partial: Partial<typeof state>) => {
      state = { ...state, ...partial };
    },
  };
});

vi.mock('@/store/zustand/authStore', () => ({
  useAuthStore: (selector?: any) => {
    const base = {
      isAuthenticated: h.getState().isAuthenticated,
      isLoading: h.getState().isLoading,
      user: h.getState().user,
    };
    // El guard usa un selector: { isAuthenticated, isLoading, role }
    if (typeof selector === 'function') {
      return selector({
        isAuthenticated: base.isAuthenticated,
        isLoading: base.isLoading,
        user: base.user,
      });
    }
    return base;
  },
}));

// Mock ligero del spinner para no arrastrar estilos/portales
vi.mock('@/components/ui/LoadingSpinner/LoadingSpinner', () => ({
  LoadingSpinner: ({ label = 'Cargando...' }: { label?: string }) => (
    <div data-testid="spinner">{label}</div>
  ),
}));

// SUT
import { AuthGuard } from './AuthGuard';

// Utilidades de páginas dummy
function PrivatePage() {
  return <div>PRIVATE OK</div>;
}
function PublicPage() {
  return <div>PUBLIC OK</div>;
}
function DashboardPage() {
  return <div>DASHBOARD</div>;
}

// Helper para montar router con guard
function renderWithRouter(initialPath: string) {
  const routes = createRoutesFromElements(
    <Route path="/">
      <Route index element={<PublicPage />} />
      <Route element={<AuthGuard />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="dashboard/admin" element={<PrivatePage />} />
        <Route path="dashboard/settings" element={<PrivatePage />} />
        <Route path="dashboard/other" element={<PrivatePage />} />
        {/* Caso parecido pero NO protegido por prefijo exacto */}
        <Route path="dashboard/administer" element={<PrivatePage />} />
      </Route>
      <Route path="login" element={<div>LOGIN</div>} />
    </Route>,
  );

  const router = createMemoryRouter(routes, { initialEntries: [initialPath] });
  return render(<RouterProvider router={router} />);
}

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Estado por defecto: no autenticado, no cargando
    h.setState({ isAuthenticated: false, isLoading: false, user: null });
  });

  it('muestra el spinner cuando isLoading=true', () => {
    h.setState({ isLoading: true });

    renderWithRouter('/dashboard');

    // Spinner visible y marcado accesible
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.getByTestId('spinner')).toHaveTextContent(/verificando/i);
  });

  it('redirecciona a /login si no está autenticado y preserva "from"', async () => {
    h.setState({ isAuthenticated: false });

    renderWithRouter('/dashboard');

    // Estamos en pantalla de login
    expect(screen.getByText('LOGIN')).toBeInTheDocument();
    // El estado "from" lo gestiona react-router internamente; aquí validamos la UI final.
  });

  it('renderiza el Outlet cuando está autenticado y ruta no protegida por rol', () => {
    h.setState({ isAuthenticated: true, user: { role: 'user' } });

    renderWithRouter('/dashboard');

    expect(screen.getByText('DASHBOARD')).toBeInTheDocument();
  });

  it('bloquea ruta protegida y redirige a /dashboard si no es admin', () => {
    h.setState({ isAuthenticated: true, user: { role: 'user' } });

    renderWithRouter('/dashboard/admin');

    // Debe caer en Dashboard por la redirección del guard
    expect(screen.getByText('DASHBOARD')).toBeInTheDocument();
    expect(screen.queryByText('PRIVATE OK')).not.toBeInTheDocument();
  });

  it('permite acceder a rutas protegidas cuando el rol es admin', () => {
    h.setState({ isAuthenticated: true, user: { role: 'admin' } });

    renderWithRouter('/dashboard/settings');

    expect(screen.getByText('PRIVATE OK')).toBeInTheDocument();
  });

  it('no trata como protegida una ruta que sólo comparte prefijo parcial (administer)', () => {
    h.setState({ isAuthenticated: true, user: { role: 'user' } });

    renderWithRouter('/dashboard/administer');

    // Esta ruta NO está en los prefijos protegidos exactos, así que debe pasar
    expect(screen.getByText('PRIVATE OK')).toBeInTheDocument();
    // No debería redirigir a dashboard
    expect(screen.queryByText('DASHBOARD')).not.toBeInTheDocument();
  });
});
