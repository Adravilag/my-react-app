// src/features/users/components/UsersVirtualizedList.tsx

import { VirtualizedList } from "@/components/virtualization/VirtualizedList";
import { LoadingSpinner } from "@/components/ui";
import { useUsers } from "@/features/users";

type UsersVirtualizedListProps = {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  height?: number;
  className?: string;
};

export function UsersVirtualizedList({
  page = 1,
  limit = 100, // por defecto más alto para virtualización
  search,
  role,
  height = 480,
  className,
}: UsersVirtualizedListProps) {
  const { data, isLoading, isError, refetch } = useUsers({ page, limit, search, role });
  const users = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner label="Cargando usuarios..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="p-4 text-center text-red-700 bg-red-50 border rounded-md"
      >
        <p>No se pudieron cargar los usuarios.</p>
        <button className="mt-2 underline" onClick={() => refetch()}>
          Reintentar
        </button>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <p className="p-4 text-center text-gray-500">
        No hay usuarios disponibles.
      </p>
    );
  }

  return (
    <VirtualizedList
      items={users}
      estimateSize={() => 80}
      itemKey={(u) => u.id}
      containerHeight={height}
      className={["rounded border border-gray-200", className].join(" ")}
      renderItem={(user) => (
        <div className="p-4 border-b last:border-b-0">
          <h3 className="font-medium">{user.name}</h3>
          <p className="text-sm text-gray-600">{user.email}</p>
        </div>
      )}
    />
  );
}

export default UsersVirtualizedList;
