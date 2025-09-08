import { UserList } from "@/features/users";

export default function UsersPage() {
  return (
    <div className="p-6 space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Usuarios</h1>
        <p className="text-gray-600 text-sm">
          Lista en tabla con paginación y estados.
        </p>
      </header>

      <UserList />
    </div>
  );
}
