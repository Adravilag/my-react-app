import React, { Profiler } from "react";
import { UserList } from "@features/users/components/UserList/UserList";

// Callback que se ejecuta tras cada renderizado del Profiler
const onRenderCallback = (
  ...args: Parameters<React.ProfilerOnRenderCallback>
): void => {
  // Desestructuramos solo los que nos interesan (el 7º es interactions)
  const [id, phase, actualDuration, baseDuration, startTime, commitTime] = args;

  console.log("Profiler:", {
    id,
    phase,               // "mount" | "update" | "nested-update"
    actualDuration,
    baseDuration,
    startTime,
    commitTime,
  });
};

export function UsersPage() {
  return (
    <Profiler id="UserList" onRender={onRenderCallback}>
      <UserList />
    </Profiler>
  );
}
