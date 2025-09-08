import { lazy, Suspense } from "react";
import type { PropsWithChildren } from "react"; // solo tipo
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient as defaultClient } from "@services/react-query/queryClient";

// Carga perezosa del Devtools solo en desarrollo
const Devtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then(m => ({
        default: m.ReactQueryDevtools,
      }))
    )
  : null;

type AppProvidersProps = PropsWithChildren<{
  client?: typeof defaultClient; // permite inyectar otro QueryClient en tests
}>;

export function AppProviders({ children, client = defaultClient }: AppProvidersProps) {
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
