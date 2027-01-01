import { useEffect, useState } from 'react';
import type { Account } from '../account/useAccount.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { playAccess, type PlayAccess } from './playAccess.ts';

/** How long the API has to answer before somebody who started without it gets to finish. */
const patienceMs = 5_000;

/** Whether whoever is here can play at this address. */
export function usePlayAccess(
  address: string,
  { session, isLookingUp }: Pick<Account, 'session' | 'isLookingUp'>,
): PlayAccess {
  const isTakenOver = useIsTakenOver();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [isPatienceOver, setIsPatienceOver] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsPatienceOver(true), patienceMs);
    return () => clearTimeout(timer);
  }, []);

  const access = playAccess(session, openAt === address);
  const isSettled = session !== null || !isLookingUp || isPatienceOver;
  const nowOpenAt = access === 'open' && isSettled ? address : null;
  if (nowOpenAt !== openAt) setOpenAt(nowOpenAt);

  // The build writes a page without knowing who will read it, and the app has to match that first.
  return isTakenOver ? access : 'open';
}
