import { createContext } from 'react';
import type { Provider } from '../../../shared/signIn.ts';

interface SignIn {
  /** Opens the dialog. */
  open: () => void;
  providers: readonly Provider[];
  /** The page to come back to. */
  address: string;
}

/** How to sign in from here. Null where nobody can, or somebody has already. */
export const SignInContext = createContext<SignIn | null>(null);
