import { useEffect } from 'react';
import { replaceAddress } from '../addresses/currentAddress.ts';
import { isBehindHash } from '../addresses/route.ts';
import { Loading } from '../Loading.tsx';

/** Sends an old link on to where its page is now, without leaving a step for the Back button. */
export function MovedPage({ to }: { to: string }) {
  useEffect(() => {
    if (isBehindHash(to)) replaceAddress(to);
    else window.location.replace(to);
  }, [to]);
  return <Loading shape="article" />;
}
