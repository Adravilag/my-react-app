// components/navigation/Breadcrumbs.tsx

import { Link, useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbItem {
  label: string;
  href: string;
  isActive: boolean;
}

const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  users: 'Usuarios',
  profile: 'Perfil',
  settings: 'Configuración',
};

export default function Breadcrumbs() {
  const location = useLocation();

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const segments = location.pathname.split('/').filter(Boolean);

    return segments.map((segment, idx) => ({
      label: routeLabels[segment] ?? segment,
      href: `/${segments.slice(0, idx + 1).join('/')}`,
      isActive: idx === segments.length - 1,
    }));
  }, [location.pathname]);

  // Si solo hay 0-1 segmentos, no mostramos el breadcrumb
  if (breadcrumbs.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className={styles.nav}>
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link to="/" className={styles.link}>
            Inicio
          </Link>
        </li>

        {breadcrumbs.map(item => (
          <li key={item.href} className={styles.item}>
            <span className={styles.separator}>/</span>
            {item.isActive ? (
              <span className={styles.active} aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link to={item.href} className={styles.link}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
