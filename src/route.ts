import { useCallback, useEffect, useState } from 'react';

export type Route = { kind: 'home' } | { kind: 'all' } | { kind: 'add' } | { kind: 'tool'; tool: string; view?: 'models' };

/** Routes live in the URL hash (#/all, #/tool/Heygen) so a reload or a shared link opens the same page. */
export function parseHash(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#\/?/, ''));
  if (h === 'all') return { kind: 'all' };
  if (h === 'add') return { kind: 'add' };
  if (h.startsWith('tool/') && h.length > 5) {
    const rest = h.slice(5);
    if (rest.endsWith('/models') && rest.length > 7) return { kind: 'tool', tool: rest.slice(0, -7), view: 'models' };
    return { kind: 'tool', tool: rest };
  }
  return { kind: 'home' };
}

export function toHash(r: Route): string {
  return r.kind === 'home' ? '#/' : r.kind === 'all' ? '#/all' : r.kind === 'add' ? '#/add' : `#/tool/${encodeURIComponent(r.tool)}${r.view === 'models' ? '/models' : ''}`;
}

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((r: Route) => {
    window.location.hash = toHash(r);
  }, []);
  return [route, go];
}
