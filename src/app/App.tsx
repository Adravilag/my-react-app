// src/App.tsx
import "@styles/globals.css";
import { QueryProvider } from "./providers/QueryProvider";
import { AIProvider } from "./providers/AIProvider";
import { Router } from "./router";
import { QueryErrorBoundary } from "@components/layout/ErrorBoundary/QueryErrorBoundary";

export function App() {
  console.log("App renderizando");
  return (
    <QueryProvider>
      <AIProvider>
        <QueryErrorBoundary>
          <Router />
        </QueryErrorBoundary>
      </AIProvider>
    </QueryProvider>
  );
}
