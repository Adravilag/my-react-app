// src/app/RootLayout.tsx
import { useEffect, useState } from "react";
import { Outlet, ScrollRestoration, useNavigation } from "react-router-dom";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import LoadingSpinner from "@/components/ui/LoadingSpinner/LoadingSpinner";
import styles from "./RootLayout.module.css";

export default function RootLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  // Evita flicker mostrando el overlay solo si la carga dura >200ms
  const [showOverlay, setShowOverlay] = useState(false);
  useEffect(() => {
    let t: number | undefined;
    if (isLoading) {
      t = window.setTimeout(() => setShowOverlay(true), 200);
    } else {
      setShowOverlay(false);
    }
    return () => clearTimeout(t);
  }, [isLoading]);

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Saltar al contenido
      </a>

      <header className={styles.header} role="none">
        <Header />
      </header>

      {isLoading && (
        <div className={styles.topLoader} aria-hidden>
          <span className={styles.bar} />
        </div>
      )}

      <aside className={styles.sidebar}>
        <Sidebar />
      </aside>

      <main id="main" className={styles.main} aria-busy={isLoading}>
        <div className={styles.container}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <Footer />
      </footer>

      {/* Overlay de carga global durante transiciones */}
      {showOverlay && (
        <div className={styles.overlay} role="presentation" aria-hidden>
          <LoadingSpinner size="lg" label="Cargando contenido" />
        </div>
      )}

      <ScrollRestoration />
    </div>
  );
}
