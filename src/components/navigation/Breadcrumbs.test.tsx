// src/components/navigation/Breadcrumbs.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Breadcrumbs from './Breadcrumbs';

function renderAt(pathname: string) {
  return render(
    <MemoryRouter initialEntries={[pathname]}>
      <Breadcrumbs />
    </MemoryRouter>
  );
}

describe('Breadcrumbs', () => {
  it('no renderiza nada en la ruta raíz "/"', () => {
    const { container } = renderAt('/');
    expect(container.firstChild).toBeNull();
  });

  it('no renderiza nada cuando solo hay un segmento (p.ej. "/dashboard")', () => {
    const { container } = renderAt('/dashboard');
    expect(container.firstChild).toBeNull();
  });

  it('renderiza el breadcrumb con varios segmentos y aria-label accesible', () => {
    renderAt('/dashboard/users');
    const nav = screen.getByRole('navigation', { name: /breadcrumb/i });
    expect(nav).toBeInTheDocument();

    // Link inicial "Inicio"
    expect(screen.getByRole('link', { name: /inicio/i })).toHaveAttribute('href', '/');

    // "Dashboard" (mapeado) debe ser enlace intermedio
    const dashLink = screen.getByRole('link', { name: /dashboard/i });
    expect(dashLink).toHaveAttribute('href', '/dashboard');

    // "Usuarios" (mapeado) debe ser el último y activo (no enlace)
    expect(screen.queryByRole('link', { name: /usuarios/i })).toBeNull();
    const usuariosActive = screen.getByText(/usuarios/i);
    expect(usuariosActive).toHaveAttribute('aria-current', 'page');
  });

  it('usa el label mapeado si existe y el segmento bruto si no existe', () => {
    renderAt('/dashboard/custom-segment/deep');
    // "Dashboard" está mapeado
    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();

    // "custom-segment" no está mapeado => debe mostrarse tal cual (como enlace intermedio)
    const custom = screen.getByRole('link', { name: 'custom-segment' });
    expect(custom).toHaveAttribute('href', '/dashboard/custom-segment');

    // "deep" no está mapeado => último segmento activo, no enlace
    expect(screen.queryByRole('link', { name: 'deep' })).toBeNull();
    const deepActive = screen.getByText('deep');
    expect(deepActive).toHaveAttribute('aria-current', 'page');
  });

  it('todos los segmentos intermedios son enlaces con href acumulado', () => {
    renderAt('/settings/profile/security');
    // Intermedios: "Configuración" (mapeado a settings) y "Perfil" (mapeado a profile) deben ser links
    const config = screen.getByRole('link', { name: /configuración/i });
    const perfil = screen.getByRole('link', { name: /perfil/i });
    expect(config).toHaveAttribute('href', '/settings');
    expect(perfil).toHaveAttribute('href', '/settings/profile');

    // Último: "security" activo (no link)
    expect(screen.queryByRole('link', { name: /security/i })).toBeNull();
    const active = screen.getByText(/security/i);
    expect(active).toHaveAttribute('aria-current', 'page');
  });
});
