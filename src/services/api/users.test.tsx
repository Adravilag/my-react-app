import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import MockAdapter from "axios-mock-adapter";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { ReactNode } from "react";

import { apiClient } from "./client";
import { usersApi, useUsers, useUser, useCreateUser, useUpdateUser, useDeleteUser } from "./users";

// Silencia toasts en tests
vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() },
}));

const UUID = "550e8400-e29b-41d4-a716-446655440000";
const ISO = () => new Date().toISOString();

describe("services/api/users", () => {
  let mock: MockAdapter;
  let qc: QueryClient;

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );

  beforeEach(() => {
    mock = new MockAdapter(apiClient);

    // QueryClient por test (sin retries)
    qc = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  afterEach(() => {
    mock.restore();
    qc.clear();
  });

  // ---------- Capa API ----------
  it("usersApi.getAll devuelve datos validados", async () => {
    const user = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Ada Lovelace",
      email: "ada@example.com",
      role: "admin",
      isActive: true,
    };
    mock.onGet("/users").reply(200, {
      data: [user],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    const res = await usersApi.getAll();
    expect(res.data).toHaveLength(1);
    expect(res.data[0].email).toBe("ada@example.com");
    expect(res.meta?.total).toBe(1);
  });

  it("usersApi.getAll lanza si el payload no cumple el schema", async () => {
    mock.onGet("/users").reply(200, {
      data: [
        {
          id: "not-uuid",
          createdAt: "2024-01-01",
          updatedAt: "2024-01-01",
          name: "X",
          email: "invalid",
          role: "user",
        },
      ],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    await expect(usersApi.getAll()).rejects.toBeTruthy();
  });

  it("usersApi.getById valida y devuelve un usuario", async () => {
    const user = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Grace Hopper",
      email: "grace@example.com",
      role: "moderator",
    };
    mock.onGet(`/users/${UUID}`).reply(200, { data: user });

    const res = await usersApi.getById(UUID);
    expect(res.name).toBe("Grace Hopper");
  });

  it("usersApi.create valida y devuelve el usuario creado", async () => {
    const created = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Linus",
      email: "linus@example.com",
      role: "user",
      isActive: true,
    };
    mock.onPost("/users").reply(201, { data: created });

    const res = await usersApi.create({
      name: "Linus",
      email: "linus@example.com",
      role: "user",
      isActive: true,
    });
    expect(res.id).toBe(UUID);
  });

  it("usersApi.update valida y devuelve el usuario actualizado", async () => {
    const updated = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Linus T.",
      email: "linus@example.com",
      role: "user",
    };
    mock.onPut(`/users/${UUID}`).reply(200, { data: updated });

    const res = await usersApi.update(UUID, { name: "Linus T." });
    expect(res.name).toBe("Linus T.");
  });

  it("usersApi.delete resuelve sin datos", async () => {
    mock.onDelete(`/users/${UUID}`).reply(204);
    await expect(usersApi.delete(UUID)).resolves.toBeUndefined();
  });

  // ---------- Hooks (React Query) ----------
  it("useUsers obtiene y cachea la lista", async () => {
    const user = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "User 1",
      email: "u1@example.com",
      role: "user",
    };
    mock.onGet("/users").reply(200, {
      data: [user],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    const { result } = renderHook(() => useUsers(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data[0].email).toBe("u1@example.com");
  });

  it("useUser obtiene por id", async () => {
    const user = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Solo",
      email: "solo@example.com",
      role: "user",
    };
    mock.onGet(`/users/${UUID}`).reply(200, { data: user });

    const { result } = renderHook(() => useUser(UUID), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe(UUID);
  });

  it("useCreateUser muta, invalida ['users'] y cachea el detalle", async () => {
    const spyInvalidate = vi.spyOn(qc, "invalidateQueries");
    const spySet = vi.spyOn(qc, "setQueryData");

    const created = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "New",
      email: "new@example.com",
      role: "user",
      isActive: true,
    };
    mock.onPost("/users").reply(201, { data: created });

    const { result } = renderHook(() => useCreateUser(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({
        name: "New",
        email: "new@example.com",
        role: "user",
        isActive: true,
      });
    });

    expect(spyInvalidate).toHaveBeenCalledWith({ queryKey: ["users"] });
    expect(spySet).toHaveBeenCalledWith(["users", UUID], created);
    expect(qc.getQueryData(["users", UUID])).toEqual(created);
  });

  it("useUpdateUser hace optimistic update y luego invalida", async () => {
    const original = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "Orig",
      email: "orig@example.com",
      role: "user",
    };
    qc.setQueryData(["users", UUID], original);

    const updated = { ...original, name: "Updated" };
    mock.onPut(`/users/${UUID}`).reply(200, { data: updated });

    const spyInvalidate = vi.spyOn(qc, "invalidateQueries");

    const { result } = renderHook(() => useUpdateUser(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ id: UUID, name: "Updated" });
    });

    expect(qc.getQueryData(["users", UUID])).toMatchObject({ name: "Updated" });
    expect(spyInvalidate).toHaveBeenCalledWith({ queryKey: ["users", UUID] });
    expect(spyInvalidate).toHaveBeenCalledWith({ queryKey: ["users"] });
  });

  it("useDeleteUser elimina y limpia caches relacionadas", async () => {
    const user = {
      id: UUID,
      createdAt: ISO(),
      updatedAt: ISO(),
      name: "ToDelete",
      email: "td@example.com",
      role: "user",
    };
    qc.setQueryData(["users"], {
      data: [user],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });
    qc.setQueryData(["users", UUID], user);

    mock.onDelete(`/users/${UUID}`).reply(204);

    const spyInvalidate = vi.spyOn(qc, "invalidateQueries");
    const spyRemove = vi.spyOn(qc, "removeQueries");

    const { result } = renderHook(() => useDeleteUser(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync(UUID);
    });

    expect(spyInvalidate).toHaveBeenCalledWith({ queryKey: ["users"] });
    expect(spyRemove).toHaveBeenCalledWith({ queryKey: ["users", UUID] });
  });
});
