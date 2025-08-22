import type { ReactNode } from "react";
import styles from "./Header.module.css";

type HeaderProps = {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
  className?: string;
};

export default function Header({
  title = "Mi App",
  left,
  right,
  className,
}: HeaderProps) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(" ")} role="banner">
      <div className={styles.inner}>
        <div className={styles.left}>{left}</div>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.right}>{right}</div>
      </div>
    </header>
  );
}
