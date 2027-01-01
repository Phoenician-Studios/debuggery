import { createContext, type ReactNode } from 'react';

/** What to show instead of the work while the player can't do it. Null while they can. */
export const ClosedWorkContext = createContext<ReactNode>(null);
