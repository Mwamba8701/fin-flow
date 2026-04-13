import { useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useAsyncData<T>(loader: () => Promise<T>, dependencies: unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function run() {
      setState((current) => ({ ...current, loading: true, error: null }));

      try {
        const result = await loader();

        if (!active) {
          return;
        }

        setState({
          data: result,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (!active) {
          return;
        }

        setState({
          data: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Unexpected error',
        });
      }
    }

    void run();

    return () => {
      active = false;
    };
  }, [reloadToken, ...dependencies]);

  return {
    ...state,
    reload: () => setReloadToken((current) => current + 1),
  };
}
