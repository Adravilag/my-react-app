// src/features/users/api/usersApi.ts

import { z } from "zod";
import { apiClient, isApiError } from "@/services/api/client";
import type { ApiResponse, ApiError } from "@/services/api/client";

import { UserSchema } from "@/types/schemas";
import type { User, CreateUserRequest, UpdateUserRequest } from "@/types/schemas";

// ------------------ API ------------------
export const usersApi = {
  // GET /users
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }): Promise<ApiResponse<User[]>> => {
    const { data } = await apiClient.get<ApiResponse<unknown>>("/users", { params });
    const validated = z.array(UserSchema).parse((data as ApiResponse<unknown>).data);
    return { ...(data as ApiResponse<User[]>), data: validated };
  },

  // GET /users/:id
  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get<ApiResponse<unknown>>(`/users/${id}`);
    return UserSchema.parse(data.data);
  },

  // POST /users
  create: async (userData: CreateUserRequest): Promise<User> => {
    const { data } = await apiClient.post<ApiResponse<unknown>>("/users", userData);
    return UserSchema.parse(data.data);
  },

  // PUT /users/:id
  update: async (id: string, userData: UpdateUserRequest): Promise<User> => {
    const { data } = await apiClient.put<ApiResponse<unknown>>(`/users/${id}`, userData);
    return UserSchema.parse(data.data);
  },

  // DELETE /users/:id
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};

export type { ApiError };
export { isApiError };
