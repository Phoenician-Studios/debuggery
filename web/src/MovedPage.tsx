import { useEffect } from 'react';
import { Loading } from './Loading.tsx';

/** Sends an old link on to where its page is now, without leaving a step for the Back button. */
export function MovedPage({ to }: { to: string }) {
  useEffect(() => window.location.replace(to), [to]);
  return <Loading shape="article" />;
}
