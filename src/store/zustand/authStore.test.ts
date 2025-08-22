// src/store/authStore.test.tsx
import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "./authStore";
import type { User } from "@/types/schemas";

const userFixture: User = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  name: "Ada Lovelace",
  email: "ada@example.com",
  role: "user",
  isActive: true,
};

const resetStore = () => {
  // estado base
  useAuthStore.setState({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
  });
  // limpia persistencia
  (useAuthStore as any).persist?.clearStorage?.();
};

describe("authStore (Zustand)", () => {
  beforeEach(() => {
    localStorage.clear();
    resetStore();
  });

  it("estado inicial", () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(false);
  });

  it("login: guarda usuario/	token y marca autenticado", () => {
    const { login } = useAuthStore.getState();

    login(userFixture, "token-123");

    const s = useAuthStore.getState();
    expect(s.user?.email).toBe("ada@example.com");
    expect(s.token).toBe("token-123");
    expect(s.isAuthenticated).toBe(true);
    expect(localStorage.getItem("authToken")).toBe("token-123");

    // persistió sólo los campos configurados (partialize)
    const raw = localStorage.getItem("auth-store");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.state).toMatchObject({
      token: "token-123",
      isAuthenticated: true,
    });
  });

  it("updateUser: fusiona datos parciales", () => {
    const { login, updateUser } = useAuthStore.getState();
    login(userFixture, "t");
    updateUser({ name: "Ada L." });

    expect(useAuthStore.getState().user?.name).toBe("Ada L.");
  });

  it("setLoading: cambia bandera de carga", () => {
    const { setLoading } = useAuthStore.getState();
    setLoading(true);
    expect(useAuthStore.getState().isLoading).toBe(true);
    setLoading(false);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  it("logout: limpia estado y elimina authToken", () => {
    const { login, logout } = useAuthStore.getState();
    login(userFixture, "t");
    logout();

    const s = useAuthStore.getState();
    expect(s.user).toBeNull();
    expect(s.token).toBeNull();
    expect(s.isAuthenticated).toBe(false);
    expect(localStorage.getItem("authToken")).toBeNull();
  });

  it("rehydrate: restaura desde localStorage (partialize), isLoading no se persiste", async () => {
    // Simula estado persistido por zustand/persist
    localStorage.setItem(
      "auth-store",
      JSON.stringify({
        version: 0,
        state: {
          user: userFixture,
          token: "persisted-token",
          isAuthenticated: true,
        },
      }),
    );

    // rehidrata desde storage
    await (useAuthStore as any).persist?.rehydrate?.();

    const s = useAuthStore.getState();
    expect(s.user?.email).toBe("ada@example.com");
    expect(s.token).toBe("persisted-token");
    expect(s.isAuthenticated).toBe(true);
    // isLoading no se persiste (partialize)
    expect(s.isLoading).toBe(false);
  });
});
