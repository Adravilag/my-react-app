// src/app/providers/AppProviders.tsx

import type { PropsWithChildren } from "react";
import { QueryProvider } from "./QueryProvider";
import { AIProvider } from "./AIProvider";

export function AppProviders({ children }: PropsWithChildren) {
  console.log("AppProviders renderizando");
  return (
    <QueryProvider>
      <AIProvider>
        {children}
      </AIProvider>
    </QueryProvider>
  );
}
