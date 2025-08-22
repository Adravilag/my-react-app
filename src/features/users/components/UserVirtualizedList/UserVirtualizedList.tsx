// src/features/users/components/UsersVirtualizedList.tsx

import { VirtualizedList } from '@/components/virtualization/VirtualizedList';
import { useUsers } from '@/services/api/users';

export function UsersVirtualizedList() {
  const { data } = useUsers();
  const users = data?.data ?? []; // ajusta según tu shape

  return (
    <VirtualizedList
      items={users}
      estimateSize={() => 80}
      itemKey={(u) => u.id}
      containerHeight={480}
      className="rounded border border-gray-200"
      renderItem={(user) => (
        <div className="p-4 border-b last:border-b-0">
          <h3 className="font-medium">{user.name}</h3>
          <p className="text-sm text-gray-600">{user.email}</p>
        </div>
      )}
    />
  );
}
