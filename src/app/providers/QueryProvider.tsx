// src/app/providers/QueryProvider.tsx
import { lazy, Suspense, type PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient as defaultClient } from "@services/react-query/queryClient";

const Devtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then(m => ({ default: m.ReactQueryDevtools }))
    )
  : null;

export function QueryProvider({ children, client = defaultClient }: PropsWithChildren<{ client?: typeof defaultClient }>) {
  return (
    <QueryClientProvider client={client}>
      {children}
      {import.meta.env.DEV && Devtools && (
        <Suspense fallback={null}>
          <Devtools initialIsOpen={false} />
        </Suspense>
      )}
    </QueryClientProvider>
  );
}
