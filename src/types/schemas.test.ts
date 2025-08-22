// src/types/schemas.test.ts
import { describe, it, expect } from "vitest";
import { z } from "zod";
import {
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  PaginationSchema,
  PaginatedResponseSchema,
} from "./schemas";

const ISO = () => new Date().toISOString();
const UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("Zod Schemas", () => {
  describe("UserSchema", () => {
    it("valida un usuario completo y aplica defaults en preferences", () => {
        const res = UserSchema.safeParse({
          id: UUID,
          createdAt: ISO(),
          updatedAt: ISO(),
          name: "Ada Lovelace",
          email: "ada@example.com",
          role: "admin",
          // preferences vacío -> aplica defaults internos
          preferences: {},
        });
        expect(res.success).toBe(true);
        if (res.success) {
          const u = res.data;
          expect(u.preferences?.theme).toBe("system");
          expect(u.preferences?.notifications).toBe(true);
          expect(u.preferences?.language).toBe("es");
        }
    });

    it("falla con email inválido", () => {
      const res = UserSchema.safeParse({
        id: UUID,
        createdAt: ISO(),
        updatedAt: ISO(),
        name: "Ada",
        email: "no-es-email",
        role: "user",
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error).toBeInstanceOf(z.ZodError);
        expect(res.error.issues.some(i => i.path.join(".") === "email")).toBe(true);
      }
    });

    it("falla con uuid inválido y datetime inválido", () => {
      const res = UserSchema.safeParse({
        id: "123",
        createdAt: "2024-01-01", // sin offset ni Z
        updatedAt: "2024-01-01",
        name: "Ada",
        email: "ada@example.com",
        role: "user",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("CreateUserSchema / UpdateUserSchema", () => {
    it("CreateUserSchema permite mínimos y preferences undefined", () => {
      const res = CreateUserSchema.safeParse({
        name: "Linus",
        email: "linus@example.com",
        role: "user",
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect((res.data as any).id).toBeUndefined();
        expect(res.data).not.toHaveProperty("createdAt");
        expect(res.data).not.toHaveProperty("updatedAt");
        expect(res.data).not.toHaveProperty("preferences"); // opcional -> undefined si no se envía
      }
    });

    it("UpdateUserSchema permite parcial (p.ej. solo name)", () => {
      const res = UpdateUserSchema.safeParse({ name: "Nuevo Nombre" });
      expect(res.success).toBe(true);
    });

    it("UpdateUserSchema permite objeto vacío (tal y como está definido)", () => {
      const res = UpdateUserSchema.safeParse({});
      expect(res.success).toBe(true);
      // Si quisieras exigir “al menos un campo”, añade un .refine() en el schema.
    });
  });

  describe("PaginationSchema", () => {
    it("aplica defaults de page=1 y limit=20", () => {
      const res = PaginationSchema.parse({
        total: 100,
        totalPages: 5,
      });
      expect(res.page).toBe(1);
      expect(res.limit).toBe(20);
      expect(res.total).toBe(100);
      expect(res.totalPages).toBe(5);
    });
  });

  describe("PaginatedResponseSchema(User)", () => {
    it("valida una respuesta paginada de usuarios", () => {
      const UsersPage = PaginatedResponseSchema(UserSchema);
      const data = {
        data: [
          {
            id: UUID,
            createdAt: ISO(),
            updatedAt: ISO(),
            name: "Grace Hopper",
            email: "grace@example.com",
            role: "moderator",
          },
        ],
        meta: {
          page: 2,
          limit: 10,
          total: 25,
          totalPages: 3,
        },
      };
      const res = UsersPage.safeParse(data);
      expect(res.success).toBe(true);
    });

    it("falla si data no cumple el itemSchema", () => {
      const UsersPage = PaginatedResponseSchema(UserSchema);
      const bad = {
        data: [
          {
            // falta id/fechas/email válidos
            name: "X",
            role: "user",
          },
        ],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      };
      const res = UsersPage.safeParse(bad);
      expect(res.success).toBe(false);
    });
  });
});
