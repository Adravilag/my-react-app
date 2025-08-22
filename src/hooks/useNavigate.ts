// hooks/useNavigate.ts
import { useNavigate as useRouterNavigate, useLocation } from 'react-router-dom';
import { useCallback } from 'react';

export function useAppNavigate() {
  const navigate = useRouterNavigate();
  const location = useLocation();

  // Navegación con estado previo
  const navigateWithReturn = useCallback(
    (to: string) => {
      navigate(to, { state: { from: location } });
    },
    [navigate, location]
  );

  // Volver a la página anterior o fallback
  const goBack = useCallback(
    (fallback: string = '/') => {
      const state = location.state as { from?: Location };
      if (state?.from) {
        navigate(state.from.pathname + state.from.search);
      } else {
        navigate(fallback);
      }
    },
    [navigate, location]
  );

  // Navegación con parámetros de búsqueda
  const navigateWithParams = useCallback(
    (to: string, params: Record<string, string>) => {
      const searchParams = new URLSearchParams(params);
      navigate(`${to}?${searchParams}`);
    },
    [navigate]
  );

  return {
    navigate,
    navigateWithReturn,
    goBack,
    navigateWithParams,
  };
}