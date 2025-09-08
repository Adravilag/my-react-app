import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

interface DebouncedSearchProps {
  /**
   * La función que se ejecuta con el término de búsqueda,
   * después de que el usuario deja de escribir.
   */
  onSearch: (query: string) => void;
}

/**
 * Un componente de campo de búsqueda con funcionalidad de "debounce".
 * Llama a la función `onSearch` solo después de que el usuario
 * ha dejado de escribir por un período de tiempo.
 */
export function DebouncedSearch({ onSearch }: DebouncedSearchProps) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    // Solo ejecuta la búsqueda si el término no está vacío
    if (debouncedQuery) {
      onSearch(debouncedQuery);
    }
  }, [debouncedQuery, onSearch]);

  return (
    <input
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Buscar..."
      className="w-full p-2 border rounded"
    />
  );
}