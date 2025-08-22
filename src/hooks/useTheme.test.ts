import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTheme } from "./useTheme";

// --- Mock matchMedia con getter para matches (readonly) ---
type Listener = (ev: { matches: boolean }) => void;

let mockMql: any; // expuesto para _dispatch en los tests
const originalMatchMedia = globalThis.matchMedia;

function installMatchMedia(initialMatches = false) {
  const listeners = new Set<Listener>();
  let _matches = initialMatches;

  mockMql = {
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (type: string, cb: any) => {
      if (type === "change") listeners.add(cb);
    },
    removeEventListener: (type: string, cb: any) => {
      if (type === "change") listeners.delete(cb);
    },
    // Compat antigua
    addListener: (cb: any) => listeners.add(cb),
    removeListener: (cb: any) => listeners.delete(cb),
    dispatchEvent: () => true,
    _dispatch: (matches: boolean) => {
      _matches = matches;
      const evt = { matches } as any;
      listeners.forEach((cb) => cb(evt));
      if (typeof mockMql.onchange === "function") mockMql.onchange(evt);
    },
  } as any;

  // matches como getter (readonly)
  Object.defineProperty(mockMql, "matches", { get: () => _matches });

  (globalThis as any).matchMedia = vi.fn(() => mockMql);
}

beforeAll(() => {
  installMatchMedia(false); // por defecto, sistema = light
});

afterAll(() => {
  if (originalMatchMedia) globalThis.matchMedia = originalMatchMedia;
  else delete (globalThis as any).matchMedia;
});

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

const themeAttr = () => document.documentElement.getAttribute("data-theme");

describe("useTheme", () => {
  it("inicializa desde localStorage si existe", () => {
    localStorage.setItem("theme", "dark");
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("dark");
    expect(themeAttr()).toBe("dark");
  });

  it("inicializa como 'system' si no hay storage y aplica según mql (light por defecto)", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("system");
    expect(themeAttr()).toBe("light"); // mockMql.matches = false
  });

  it("setTheme('light' | 'dark') aplica data-theme y persiste", () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setTheme("dark"));
    expect(themeAttr()).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");

    act(() => result.current.setTheme("light"));
    expect(themeAttr()).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("theme 'system' reacciona a cambios del SO (matchMedia change)", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("system");
    expect(themeAttr()).toBe("light");

    act(() => mockMql._dispatch(true));
    expect(themeAttr()).toBe("dark");

    act(() => mockMql._dispatch(false));
    expect(themeAttr()).toBe("light");
  });

  it("si el tema es explícito, ignora cambios del SO", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setTheme("dark"));
    expect(themeAttr()).toBe("dark");

    act(() => mockMql._dispatch(false));
    expect(themeAttr()).toBe("dark");
  });

  it("persiste 'system' y aplica valor efectivo según SO", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("system");
    expect(localStorage.getItem("theme")).toBe("system");
    expect(themeAttr()).toBe("light");

    act(() => mockMql._dispatch(true));
    expect(localStorage.getItem("theme")).toBe("system");
    expect(themeAttr()).toBe("dark");
  });
});
