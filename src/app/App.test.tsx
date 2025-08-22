// src/app/App.test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

// 👇 Crear mocks con hoisted para que existan antes de los vi.mock (ESM-safe)
const h = vi.hoisted(() => {
  return {
    AppProvidersMock: vi.fn(({ children }: { children: React.ReactNode }) => (
      <div data-testid="providers">{children}</div>
    )),
    QueryErrorBoundaryMock: vi.fn(({ children }: { children: React.ReactNode }) => (
      <div data-testid="qeb">{children}</div>
    )),
    RouterMock: vi.fn(() => <div data-testid="router">Router Mock</div>),
  };
});

// 🔧 Mockear exactamente los MISMOS paths que usa App.tsx
vi.mock('./providers', () => ({
  AppProviders: h.AppProvidersMock,
}));

vi.mock('./router', () => ({
  Router: h.RouterMock,
}));

vi.mock('@components/layout/ErrorBoundary/QueryErrorBoundary', () => ({
  QueryErrorBoundary: h.QueryErrorBoundaryMock,
}));

// Importar el SUT después de definir los mocks
import { App } from './App';

describe('App.tsx', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el árbol correcto: Providers -> ErrorBoundary -> Router', () => {
    const { container } = render(<App />);

    // A) Se han llamado los componentes mock
    expect(h.AppProvidersMock).toHaveBeenCalledTimes(1);
    expect(h.QueryErrorBoundaryMock).toHaveBeenCalledTimes(1);
    expect(h.RouterMock).toHaveBeenCalledTimes(1);

    // B) Estructura DOM: providers contiene error boundary, que contiene router
    const providers = screen.getByTestId('providers');
    const qeb = screen.getByTestId('qeb');
    const router = screen.getByTestId('router');

    expect(providers).toContainElement(qeb);
    expect(qeb).toContainElement(router);

    // C) Sanity check
    expect(container).toHaveTextContent('Router Mock');
  });
});
