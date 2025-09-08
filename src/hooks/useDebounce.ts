import { useState, useEffect } from 'react';

/**
 * Hook para "debounce" un valor. Retrasa la actualización del valor
 * hasta que ha pasado un tiempo de inactividad, lo que es útil para
 * evitar que se ejecuten funciones costosas (como peticiones a la API)
 * con demasiada frecuencia.
 *
 * @param value El valor que se va a debouncar.
 * @param delay El tiempo de retraso en milisegundos.
 * @returns El valor debouncado.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Establece un temporizador que actualiza el valor debouncado después del retraso.
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cancela el temporizador si el valor cambia o el componente se desmonta.
    // Esto previene que la actualización del estado se ejecute con un valor obsoleto.
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}