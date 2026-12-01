import { useEffect, useState } from 'react';

// "#/certificates" -> "certificates". Plain anchors like "#skills" are not routes -> null
const readRoute = (): string | null => {
  const { hash } = window.location;
  return hash.startsWith('#/') ? hash.slice(2) : null;
};

export function useHashRoute(): string | null {
  const [route, setRoute] = useState<string | null>(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}