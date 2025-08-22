import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAppSearchParams } from "./useSearchParams";

// Variables que controlará el mock
let currentParams: URLSearchParams;
let mockSetSearchParams: ReturnType<typeof vi.fn>;

// Mock de react-router-dom -> useSearchParams
vi.mock("react-router-dom", () => {
  return {
    useSearchParams: () => [currentParams, mockSetSearchParams] as const,
  };
});

describe("useAppSearchParams", () => {
  beforeEach(() => {
    // Estado inicial de la URL: ?q=hello
    currentParams = new URLSearchParams("q=hello");
    // setSearchParams soporta que le pasen función (para que el hook actual funcione)
    mockSetSearchParams = vi.fn((next: any) => {
      if (typeof next === "function") {
        const result = next(currentParams);
        // Si devuelven la misma instancia mutada o una nueva, ambas son válidas
        if (result instanceof URLSearchParams) {
          currentParams = result;
        }
      } else if (next instanceof URLSearchParams) {
        currentParams = next;
      } else if (typeof next === "object") {
        currentParams = new URLSearchParams(next as Record<string, string>);
      } else if (typeof next === "string") {
        currentParams = new URLSearchParams(next);
      }
    });
  });

  it("getParam: devuelve el valor existente", () => {
    const { result } = renderHook(() => useAppSearchParams());
    expect(result.current.getParam("q")).toBe("hello");
  });

  it("getParam: devuelve el defaultValue cuando no existe", () => {
    const { result } = renderHook(() => useAppSearchParams());
    expect(result.current.getParam("page", "1")).toBe("1");
  });

  it("setParam: actualiza el parámetro en la URL (vía setSearchParams)", () => {
    const { result } = renderHook(() => useAppSearchParams());

    act(() => {
      result.current.setParam("page", "2");
    });

    // Se llamó a setSearchParams
    expect(mockSetSearchParams).toHaveBeenCalledTimes(1);

    // La instancia actualizada contiene el cambio
    expect(currentParams.get("page")).toBe("2");
    // Conserva otros params
    expect(currentParams.get("q")).toBe("hello");
  });

  it("deleteParam: elimina el parámetro de la URL", () => {
    // Partimos con ?q=hello&page=5
    currentParams = new URLSearchParams("q=hello&page=5");

    const { result } = renderHook(() => useAppSearchParams());

    act(() => {
      result.current.deleteParam("page");
    });

    expect(mockSetSearchParams).toHaveBeenCalledTimes(1);
    expect(currentParams.get("page")).toBeNull();
    expect(currentParams.get("q")).toBe("hello");
  });

  it("expone searchParams y setSearchParams del router", () => {
    const { result } = renderHook(() => useAppSearchParams());
    // Es la misma referencia que entrega el mock
    expect(result.current.searchParams).toBeInstanceOf(URLSearchParams);
    expect(result.current.setSearchParams).toBe(mockSetSearchParams);
  });
});