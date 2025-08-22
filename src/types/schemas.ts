// types/schemas.ts
import { z } from 'zod';

// Schema base para entidades
const BaseEntity = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// Schema de usuario
export const UserSchema = BaseEntity.extend({
  name: z.string().min(1, 'Nombre requerido').max(100, 'Nombre muy largo'),
  email: z.string().email('Email inválido'),
  avatar: z.string().url().optional(),
  role: z.enum(['admin', 'user', 'moderator']),
  isActive: z.boolean().default(true),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'system']).default('system'),
    notifications: z.boolean().default(true),
    language: z.string().default('es'),
  }).optional(),
});

export type User = z.infer<typeof UserSchema>;

// Schema de paginación
export const PaginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  total: z.number().min(0),
  totalPages: z.number().min(0),
});

export const PaginatedResponseSchema = <T extends z.ZodType>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
    meta: PaginationSchema,
  });

// Schemas de requests
export const CreateUserSchema = UserSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateUserSchema = CreateUserSchema.partial();

export type CreateUserRequest = z.infer<typeof CreateUserSchema>;
export type UpdateUserRequest = z.infer<typeof UpdateUserSchema>;