// hooks/useInView.tsx

import { useState, useEffect, useRef, type ReactNode } from 'react';

/**
 * Hook para detectar si un elemento está visible en el viewport.
 * @param options Opciones de Intersection Observer
 * @returns Una tupla con una referencia y un valor booleano que indica si el elemento es visible.
 */
export function useInView<T extends HTMLElement>(options: IntersectionObserverInit = {}) {
  const [inView, setInView] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.1, ...options }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [options.threshold, options.root, options.rootMargin]);

  return [ref, inView] as const;
}

// Uso para lazy loading
interface LazySectionProps {
  children: ReactNode;
}

/**
 * Componente para cargar contenido de forma diferida (lazy loading).
 * Muestra un esqueleto hasta que el contenido se vuelve visible.
 */
export function LazySection({ children }: LazySectionProps) {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref}>
      {inView ? children : <div className="h-64 bg-gray-100" />}
    </div>
  );
}