// src/hooks/useTheme.ts

import { useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark" | "system";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    try {
      return (localStorage.getItem("theme") as Theme) || "system";
    } catch {
      return "system";
    }
  });

  const mql = useMemo(
    () => (typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null),
    []
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;

    const apply = (t: Theme) => {
      if (t === "system") {
        const system = mql?.matches ? "dark" : "light";
        root.setAttribute("data-theme", system);
      } else {
        root.setAttribute("data-theme", t);
      }
    };

    apply(theme);

    // Persistencia
    try { localStorage.setItem("theme", theme); } catch {}

    // Reaccionar a cambios del SO si estás en "system"
    const onChange = () => { if (theme === "system") apply("system"); };
    mql?.addEventListener?.("change", onChange);

    return () => mql?.removeEventListener?.("change", onChange);
  }, [theme, mql]);

  return { theme, setTheme };
}
