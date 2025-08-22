// src/app/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root")!;
ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ── Web Vitals: sólo en navegador y en producción ─────────────────────────────
if (typeof window !== "undefined" && import.meta.env.PROD) {
  const bootWebVitals = () => {
    import("@/utils/webVitals").then(({ initWebVitals }) => initWebVitals());
  };

  // Si existe, espera a un hueco ocioso para no estorbar el render
  if ("requestIdleCallback" in window) {
    (window as any).requestIdleCallback(bootWebVitals);
  } else {
    setTimeout(bootWebVitals, 0);
  }
}
