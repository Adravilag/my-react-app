import type { ReactNode } from "react";
import styles from "./Footer.module.css";

type FooterProps = {
  className?: string;
  /** Contenido central. Si no se pasa, se muestra "© {year} Mi App" */
  children?: ReactNode;
  /** Slot opcional a la izquierda (por ej. links) */
  left?: ReactNode;
  /** Slot opcional a la derecha (por ej. redes) */
  right?: ReactNode;
};

export default function Footer({ className, children, left, right }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      className={[styles.footer, className].filter(Boolean).join(" ")}
      role="contentinfo"
    >
      <div className={styles.inner}>
        <div className={styles.left}>{left}</div>

        <div className={styles.center}>
          {children ?? <small className={styles.copy}>&copy; {year} Mi App</small>}
        </div>

        <div className={styles.right}>{right}</div>
      </div>
    </footer>
  );
}
