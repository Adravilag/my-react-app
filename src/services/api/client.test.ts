// src/services/api/client.test.ts
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import MockAdapter from "axios-mock-adapter";
import { apiClient } from "./client";
import { toast } from "sonner";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

describe("apiClient interceptors", () => {
  let mock: MockAdapter;
  let originalLocation: Location;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
    vi.clearAllMocks();
    localStorage.clear();
    window.history.replaceState({}, "", "/");

    // Guarda y reemplaza window.location con uno “espiable”
    originalLocation = window.location;
    // @ts-expect-error redefinimos por test
    delete window.location;
    // @ts-expect-error redefinimos por test
    window.location = {
      ...originalLocation,
      assign: vi.fn(), // <-- lo que vamos a verificar
    };
  });

  afterEach(() => {
    mock.restore();
    // Restituye el objeto original
    Object.defineProperty(window, "location", {
      value: originalLocation,
      configurable: true,
      writable: true,
    });
  });

  it("añade Authorization cuando hay token", async () => {
    localStorage.setItem("authToken", "abc123");

    mock.onGet("/ping").reply(config => {
      const headers: any = config.headers as any;
      const auth = headers?.Authorization ?? headers?.get?.("Authorization");
      expect(auth).toBe("Bearer abc123");
      return [200, { ok: true }];
    });

    const res = await apiClient.get("/ping");
    expect(res.status).toBe(200);
  });

  it("no añade Authorization cuando no hay token", async () => {
    mock.onGet("/ping").reply(config => {
      const headers: any = config.headers as any;
      const auth = headers?.Authorization ?? headers?.get?.("Authorization");
      expect(auth).toBeUndefined();
      return [200, { ok: true }];
    });

    await apiClient.get("/ping");
  });

  it("401: limpia token, notifica y redirige a /login", async () => {
    localStorage.setItem("authToken", "abc123");
    mock.onGet("/secure").reply(401, { message: "unauthorized" });

    await expect(apiClient.get("/secure")).rejects.toBeTruthy();

    expect(localStorage.getItem("authToken")).toBeNull();
    expect((toast.error as any).mock.calls[0][0]).toMatch(/Sesión expirada/i);
    expect((window.location.assign as any)).toHaveBeenCalledWith("/login");
  });

  it("422: muestra todos los mensajes de validación", async () => {
    mock.onPost("/submit").reply(422, {
      errors: { email: ["Correo inválido"], password: ["Muy corta"] },
    });

    await expect(apiClient.post("/submit", {})).rejects.toBeTruthy();

    const calls = (toast.error as any).mock.calls.map((c: any[]) => c[0]);
    expect(calls).toEqual(expect.arrayContaining(["Correo inválido", "Muy corta"]));
  });

  it("404: mensaje amable y `apiError` adjunto", async () => {
    mock.onGet("/missing").reply(404, {});

    try {
      await apiClient.get("/missing");
      throw new Error("should throw");
    } catch (e: any) {
      const lastMsg = (toast.error as any).mock.calls.at(-1)?.[0];
      expect(lastMsg).toMatch(/Recurso no encontrado/i);
      expect(e?.apiError?.status).toBe(404);
      expect(e?.apiError?.message).toMatch(/Recurso no encontrado/i);
    }
  });

  it("timeout: status 0 y mensaje correcto", async () => {
    mock.onGet("/slow").timeout();

    await expect(apiClient.get("/slow")).rejects.toBeTruthy();

    const lastMsg = (toast.error as any).mock.calls.at(-1)?.[0];
    expect(lastMsg).toMatch(/Tiempo de espera/i);
  });

  it("network error: status 0 y mensaje correcto", async () => {
    mock.onGet("/offline").networkError();

    await expect(apiClient.get("/offline")).rejects.toBeTruthy();

    const lastMsg = (toast.error as any).mock.calls.at(-1)?.[0];
    expect(lastMsg).toMatch(/Error de conexión/i);
  });
});
