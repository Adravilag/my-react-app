// src/features/users/components/UserList/UserList.tsx
import { useMemo } from "react";
import { useUsers } from "@/features/users";
import { LoadingSpinner } from "@/components/ui";

type UserListProps = {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  className?: string;
};

export function UserList({ page = 1, limit = 20, search, role, className }: UserListProps) {
  const { data, isLoading, isError, refetch, isFetching } = useUsers({ page, limit, search, role });

  const users = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  if (isLoading) {
    return (
      <div className="py-8 flex justify-center">
        <LoadingSpinner label="Cargando usuarios..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="p-4 border rounded-md text-red-700 bg-red-50">
        <p>No se pudieron cargar los usuarios.</p>
        <button className="mt-2 underline" onClick={() => refetch()}>
          Reintentar
        </button>
      </div>
    );
  }

  if (!users.length) {
    return <p className="text-gray-600">No hay usuarios.</p>;
  }

  return (
    <div className={className}>
      {/* Barra de estado de carga en segundo plano (cambios de página/filtros) */}
      {isFetching && (
        <div role="status" aria-live="polite" className="mb-2 text-sm text-gray-500">
          Actualizando…
        </div>
      )}

      <div className="overflow-x-auto rounded-md border">
        <table className="min-w-full divide-y divide-gray-200">
          <caption className="sr-only">Lista de usuarios</caption>
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-3 py-2 text-left text-sm font-semibold text-gray-700">
                Nombre
              </th>
              <th scope="col" className="px-3 py-2 text-left text-sm font-semibold text-gray-700">
                Email
              </th>
              <th scope="col" className="px-3 py-2 text-left text-sm font-semibold text-gray-700">
                Rol
              </th>
              <th scope="col" className="px-3 py-2 text-left text-sm font-semibold text-gray-700">
                Estado
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-3 py-2">{u.name}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2 capitalize">{u.role}</td>
                <td className="px-3 py-2">
                  {u.isActive ? (
                    <span className="inline-flex items-center rounded px-2 py-0.5 text-xs bg-green-100 text-green-800">
                      Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded px-2 py-0.5 text-xs bg-gray-100 text-gray-700">
                      Inactivo
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación básica si viene meta */}
      {meta && (
        <nav className="mt-3 flex items-center justify-between text-sm" aria-label="Paginación">
          <span className="text-gray-600">
            Página {meta.page} de {meta.total} · {meta.total} usuarios
          </span>
          <div className="space-x-2">
            <button
              className="rounded border px-3 py-1 disabled:opacity-50"
              onClick={() => refetch()}
              disabled={meta.page <= 1}
            >
              ← Anterior
            </button>
            <button
              className="rounded border px-3 py-1 disabled:opacity-50"
              onClick={() => refetch()}
              disabled={meta.page >= meta.total}
            >
              Siguiente →
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export default UserList;
