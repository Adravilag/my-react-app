// hooks/useSearchParams.ts
import { useSearchParams as useRouterSearchParams } from 'react-router-dom';
import { useCallback } from 'react';

export function useAppSearchParams() {
  const [searchParams, setSearchParams] = useRouterSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      setSearchParams(prev => {
        prev.set(key, value);
        return prev;
      });
    },
    [setSearchParams]
  );

  const deleteParam = useCallback(
    (key: string) => {
      setSearchParams(prev => {
        prev.delete(key);
        return prev;
      });
    },
    [setSearchParams]
  );

  const getParam = useCallback(
    (key: string, defaultValue?: string) => {
      return searchParams.get(key) || defaultValue;
    },
    [searchParams]
  );

  return {
    searchParams,
    setParam,
    deleteParam,
    getParam,
    setSearchParams,
  };
}