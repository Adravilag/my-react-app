import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

// 1. Define tus enlaces de navegación como un array de objetos.
const navLinks = [
  { to: "/", label: "Inicio", end: true },
  { to: "/ai-demo", label: "🤖 AI Demo", end: false },
  { to: "/about", label: "About", end: false },
  { to: "/users", label: "Usuarios", end: false },
  { to: "/users/virtualized", label: "Usuarios (Virtualized)", end: false },
];

export default function Sidebar() {
  return (
    <nav className={styles.sidebar} aria-label="Navegación principal">
      <ul className={styles.list}>
        {/* 2. Itera sobre el array para renderizar cada enlace. */}
        {navLinks.map(link => (
          <li key={link.to}>
            {" "}
            {/* La 'key' es importante para React */}
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? styles.active : "")}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
