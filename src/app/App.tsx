// src/App.tsx
import "@styles/globals.css";
import { AppProviders } from "./providers";
import { Router } from "./router";
import { QueryErrorBoundary } from "@components/layout/ErrorBoundary/QueryErrorBoundary";

export function App() {
  return (
    <AppProviders>
      <QueryErrorBoundary>
        <Router />
      </QueryErrorBoundary>
    </AppProviders>
  );
}
