// src/hooks/useLocalStorage.test.tsx
import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("devuelve el valor inicial si no hay nada en localStorage", () => {
    const { result } = renderHook(() => useLocalStorage("count", 0));
    expect(result.current[0]).toBe(0);
  });

  it("lee el valor existente desde localStorage", () => {
    localStorage.setItem("count", JSON.stringify(5));
    const { result } = renderHook(() => useLocalStorage("count", 0));
    expect(result.current[0]).toBe(5);
  });

  it("setValue actualiza estado y localStorage (valor directo)", () => {
    const { result } = renderHook(() => useLocalStorage("msg", "hi"));
    act(() => result.current[1]("hello"));
    expect(result.current[0]).toBe("hello");
    expect(localStorage.getItem("msg")).toBe(JSON.stringify("hello"));
  });

  it("setValue acepta función (prev => next)", () => {
    const { result } = renderHook(() => useLocalStorage("n", 1));
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(2);
    expect(localStorage.getItem("n")).toBe("2");
  });

  it("si el JSON en storage es inválido, usa initialValue", () => {
    localStorage.setItem("broken", "{not-json");
    const { result } = renderHook(() => useLocalStorage("broken", "fallback"));
    expect(result.current[0]).toBe("fallback");
  });
});