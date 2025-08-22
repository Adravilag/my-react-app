// src/hooks/useNavigate.test.tsx
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAppNavigate } from "./useNavigate";

let mockNavigate: ReturnType<typeof vi.fn>;
let mockLocation: { pathname: string; search: string; state?: any };

// Mock react-router-dom hooks
vi.mock("react-router-dom", () => {
  return {
    useNavigate: () => mockNavigate,
    useLocation: () => mockLocation,
  };
});

describe("useAppNavigate", () => {
  beforeEach(() => {
    mockNavigate = vi.fn();
    mockLocation = { pathname: "/current", search: "", state: undefined };
  });

  it("expose navigate original", () => {
    const { result } = renderHook(() => useAppNavigate());
    expect(result.current.navigate).toBe(mockNavigate);
  });

  it("navigateWithReturn: navega con state.from = location actual", () => {
    const { result } = renderHook(() => useAppNavigate());

    act(() => result.current.navigateWithReturn("/dest"));
    expect(mockNavigate).toHaveBeenCalledWith("/dest", {
      state: { from: mockLocation },
    });
  });

  it("goBack: si hay state.from vuelve a esa ruta (pathname + search)", () => {
    mockLocation.state = {
      from: { pathname: "/prev", search: "?q=1" },
    };

    const { result } = renderHook(() => useAppNavigate());

    act(() => result.current.goBack());
    expect(mockNavigate).toHaveBeenCalledWith("/prev?q=1");
  });

  it("goBack: sin state.from usa fallback proporcionado", () => {
    mockLocation.state = undefined;
    const { result } = renderHook(() => useAppNavigate());

    act(() => result.current.goBack("/fallback"));
    expect(mockNavigate).toHaveBeenCalledWith("/fallback");
  });

  it("goBack: sin state.from ni fallback usa '/'", () => {
    mockLocation.state = undefined;
    const { result } = renderHook(() => useAppNavigate());

    act(() => result.current.goBack());
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("navigateWithParams: compone query correctamente", () => {
    const { result } = renderHook(() => useAppNavigate());

    act(() => result.current.navigateWithParams("/list", { page: "2", q: "abc" }));
    expect(mockNavigate).toHaveBeenCalledTimes(1);

    const [arg] = mockNavigate.mock.calls[0];
    expect(typeof arg).toBe("string");
    const url = new URL(String(arg), "http://localhost"); // base dummy
    expect(url.pathname).toBe("/list");
    // Los params pueden no tener orden garantizado, comprobamos contenido
    const params = url.searchParams;
    expect(params.get("page")).toBe("2");
    expect(params.get("q")).toBe("abc");
  });
});
