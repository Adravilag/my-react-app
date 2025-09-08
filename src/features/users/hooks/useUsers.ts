// src/features/users/hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersApi, isApiError, type ApiError } from "../api/usersApi";
import type { User, CreateUserRequest, UpdateUserRequest } from "@/types/schemas";

// Queries
export const useUsers = (params?: Parameters<typeof usersApi.getAll>[0]) =>
  useQuery({
    queryKey: ["users", params],
    queryFn: () => usersApi.getAll(params),
    staleTime: 5 * 60 * 1000,
  });

export const useUser = (id: string) =>
  useQuery({
    queryKey: ["users", id],
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  });

// Mutations
export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation<User, ApiError | unknown, CreateUserRequest>({
    mutationFn: usersApi.create,
    onSuccess: (newUser) => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.setQueryData<User>(["users", newUser.id], newUser);
      toast.success("Usuario creado exitosamente");
    },
    onError: (e) => toast.error(isApiError(e) ? e.message : "Error al crear usuario"),
  });
};

export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation<
    User,
    ApiError | unknown,
    UpdateUserRequest & { id: string },
    { previousUser?: User }
  >({
    mutationFn: ({ id, ...data }) => usersApi.update(id, data),
    onMutate: async ({ id, ...newData }) => {
      await qc.cancelQueries({ queryKey: ["users", id] });
      const previousUser = qc.getQueryData<User>(["users", id]);
      qc.setQueryData<User | undefined>(["users", id], (old) =>
        old ? ({ ...old, ...newData } as User) : old,
      );
      return { previousUser };
    },
    onError: (e, vars, ctx) => {
      if (ctx?.previousUser) qc.setQueryData(["users", vars.id], ctx.previousUser);
      toast.error(isApiError(e) ? e.message : "Error al actualizar usuario");
    },
    onSettled: (_d, _e, vars) => {
      qc.invalidateQueries({ queryKey: ["users", vars.id] });
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation<void, ApiError | unknown, string>({
    mutationFn: usersApi.delete,
    onSuccess: (_ , deletedId) => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.removeQueries({ queryKey: ["users", deletedId] });
      toast.success("Usuario eliminado exitosamente");
    },
    onError: (e) => toast.error(isApiError(e) ? e.message : "Error al eliminar usuario"),
  });
};
