// services/api/users.ts

import { z } from "zod";
import { apiClient, isApiError } from "./client";
import type { ApiResponse, ApiError } from "./client";

import { UserSchema } from "@/types/schemas";
import type { User, CreateUserRequest, UpdateUserRequest } from "@/types/schemas";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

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

    // Validar la lista de usuarios del payload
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

// ------------------ Hooks (React Query) ------------------
export const useUsers = (params?: Parameters<typeof usersApi.getAll>[0]) => {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => usersApi.getAll(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<User, ApiError | unknown, CreateUserRequest>({
    mutationFn: usersApi.create,
    onSuccess: (newUser) => {
      // Refresca la lista y cachea el detalle
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.setQueryData<User>(["users", newUser.id], newUser);
      toast.success("Usuario creado exitosamente");
    },
    onError: (error) => {
      const msg = isApiError(error) ? error.message : "Error al crear usuario";
      toast.error(msg);
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation<
    User,
    ApiError | unknown,
    UpdateUserRequest & { id: string },
    { previousUser?: User }
  >({
    mutationFn: ({ id, ...data }) => usersApi.update(id, data),
    // Optimistic update
    onMutate: async ({ id, ...newData }) => {
      await queryClient.cancelQueries({ queryKey: ["users", id] });

      const previousUser = queryClient.getQueryData<User>(["users", id]);
      queryClient.setQueryData<User | undefined>(["users", id], (old) =>
        old ? ({ ...old, ...newData } as User) : old
      );

      return { previousUser };
    },
    onError: (error, variables, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(["users", variables.id], context.previousUser);
      }
      const msg = isApiError(error) ? error.message : "Error al actualizar usuario";
      toast.error(msg);
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError | unknown, string>({
    mutationFn: usersApi.delete,
    onSuccess: (_ , deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.removeQueries({ queryKey: ["users", deletedId] });
      toast.success("Usuario eliminado exitosamente");
    },
    onError: (error) => {
      const msg = isApiError(error) ? error.message : "Error al eliminar usuario";
      toast.error(msg);
    },
  });
};
