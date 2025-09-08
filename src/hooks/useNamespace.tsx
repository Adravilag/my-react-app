// hooks/useNamespace.ts - Cargar namespaces dinámicamente
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Hook para cargar dinámicamente un namespace de traducción.
 *
 * @param {string} namespace El nombre del namespace a cargar.
 * @returns {{ ready: boolean }} Un objeto que indica si el namespace y la i18n están listos.
 */
export function useNamespace(namespace: string) {
  const { i18n, ready } = useTranslation();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Si el namespace ya está cargado, no hacemos nada.
    if (i18n.hasResourceBundle(i18n.language, namespace)) {
      setIsLoaded(true);
      return;
    }

    // Si no está cargado, lo cargamos.
    i18n.loadNamespaces([namespace])
      .then(() => setIsLoaded(true))
      .catch(error => console.error(`Failed to load namespace ${namespace}:`, error));

    // Cleanup (no se requiere, ya que loadNamespaces no tiene un "deshacer").
  }, [i18n, namespace]);

  return { ready: ready && isLoaded };
}

// Componente que carga traducciones dinámicamente
interface LazyTranslatedComponentProps {
  namespace: string;
}

/**
 * Un componente de ejemplo que utiliza el hook useNamespace
 * para mostrar contenido una vez que el namespace de traducción
 * ha sido cargado.
 */
export function LazyTranslatedComponent({ namespace }: LazyTranslatedComponentProps) {
  const { ready } = useNamespace(namespace);
  const { t } = useTranslation(namespace);

  if (!ready) {
    return <div>Loading translations...</div>;
  }

  return (
    <div>
      <h1>{t('title')}</h1>
      {/* Resto del componente */}
    </div>
  );
}