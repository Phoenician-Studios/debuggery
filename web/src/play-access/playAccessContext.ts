import { createContext } from 'react';
import type { PlayAccess } from './playAccess.ts';

/** Whether whoever is here can play. Open by default, which is how the build writes its pages. */
export const PlayAccessContext = createContext<PlayAccess>('open');
