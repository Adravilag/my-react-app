// src/test/setup.ts
import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Limpieza automática de RTL entre tests
afterEach(() => cleanup());

// Polyfills seguros para JSDOM (solo si no existen)
if (!("matchMedia" in window)) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => {
      const listeners = new Set<(e: any) => void>();
      const mql: any = {
        media: query,
        matches: false,
        onchange: null,
        addEventListener: (_: string, cb: any) => listeners.add(cb),
        removeEventListener: (_: string, cb: any) => listeners.delete(cb),
        // compat antigua
        addListener: (cb: any) => listeners.add(cb),
        removeListener: (cb: any) => listeners.delete(cb),
        dispatchEvent: () => true,
      };
      return mql;
    },
  });
}

if (!("scrollTo" in window)) {
  Object.defineProperty(window, "scrollTo", { value: vi.fn(), writable: true });
}
