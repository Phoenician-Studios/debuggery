import { createContext } from 'react';

/** Opens the sign-in dialog. Null where nobody can sign in, or somebody has already. */
export const SignInContext = createContext<(() => void) | null>(null);
