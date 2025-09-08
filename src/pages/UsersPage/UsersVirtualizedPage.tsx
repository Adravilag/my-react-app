// src/pages/UsersPage/UsersVirtualizedPage.tsx

import { UsersVirtualizedList } from "@/features/users";

export default function UsersVirtualizedPage() {
  return (
    <div className="p-6 space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Usuarios (Virtualized)</h1>
        <p className="text-gray-600 text-sm">
          Vista optimizada para manejar cientos o miles de usuarios sin perder rendimiento.
        </p>
      </header>

      <UsersVirtualizedList height={600} />
    </div>
  );
}
