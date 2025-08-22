// src/app/main.test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Hoisted para poder usarlos dentro del vi.mock ESM-safe
const h = vi.hoisted(() => {
  const renderMock = vi.fn();
  const rootMock = { render: renderMock, unmount: vi.fn() };
  const createRootMock = vi.fn(() => rootMock);
  return { renderMock, rootMock, createRootMock };
});

// 🔧 Mock de react-dom/client con default y named export
vi.mock('react-dom/client', () => ({
  default: { createRoot: h.createRootMock }, // <- default import
  createRoot: h.createRootMock,              // <- named import (por si acaso)
}));

// Mock de App para no complicar el árbol
vi.mock('./App', () => ({
  App: () => <div>AppMock</div>,
}));

describe('main.tsx (bootstrap)', () => {
  beforeEach(() => {
    vi.resetModules(); // re-ejecutar main.tsx limpio en cada test
    h.renderMock.mockClear();
    h.createRootMock.mockClear();
    h.createRootMock.mockReturnValue(h.rootMock);

    document.body.innerHTML = '<div id="root"></div>';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('debe llamar a createRoot con #root y renderizar <StrictMode><App/></StrictMode>', async () => {
    // Import dinámico del bootstrap
    await import('./main');

    const rootEl = document.getElementById('root');

    // 1) createRoot llamado con #root
    expect(h.createRootMock).toHaveBeenCalledTimes(1);
    expect(h.createRootMock).toHaveBeenCalledWith(rootEl);

    // 2) render llamado una vez
    expect(h.renderMock).toHaveBeenCalledTimes(1);

    // 3) Verificar árbol
    const renderedTree = h.renderMock.mock.calls[0][0];
    expect(renderedTree?.type).toBe(React.StrictMode);

    const child = renderedTree?.props?.children;
    const childName =
      (child?.type?.displayName as string) || (child?.type?.name as string);
    expect(childName).toBe('App');
  });
});
