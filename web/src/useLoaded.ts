import { useEffect, useState } from 'react';
import { NotLoaded } from './notLoaded.ts';

/**
 * What `load` fetched, or undefined while it's on its way. A failed download is thrown while
 * drawing, so the nearest LoadBoundary can offer a reload. It loads once, so give the component
 * a `key` when what it shows can change.
 */
export function useLoaded<T>(load: () => Promise<T>, alreadyLoaded?: T): T | undefined {
  const [initialLoad] = useState(() => load);
  const [content, setContent] = useState(alreadyLoaded);
  const [failure, setFailure] = useState<Error>();
  if (failure) throw failure;

  useEffect(() => {
    let isCurrent = true;
    initialLoad().then(
      (loaded) => isCurrent && setContent(() => loaded),
      (reason: unknown) => isCurrent && setFailure(new NotLoaded(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [initialLoad]);

  return content;
}
