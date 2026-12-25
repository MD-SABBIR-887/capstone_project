import { useCallback, useEffect, useState } from 'react';

/**
 * Load data for a page (plan.md 9.1): const { data, error, loading, reload } = useApi(() => getProduct(slug), [slug]).
 * State is only set when the request finishes, and a stale answer (deps changed meanwhile) is ignored.
 * { keepPrevious: true } keeps showing the last data while it reloads (no flash of a loading screen).
 */
export function useApi(fn, deps = [], { keepPrevious = false } = {}) {
  const [version, setVersion] = useState(0);
  const key = JSON.stringify([...deps, version]);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(fn)
      .then((data) => { if (active) setResult({ key, data, error: null }); })
      .catch((error) => { if (active) setResult({ key, data: null, error }); });
    return () => { active = false; };
    // `fn` changes on every render; the request should only re-run when `deps` change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const loading = result.key !== key;
  return { data: loading && !keepPrevious ? null : result.data, error: loading ? null : result.error, loading, reload };
}
