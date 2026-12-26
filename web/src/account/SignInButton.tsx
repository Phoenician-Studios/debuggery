import { use, type ReactNode } from 'react';
import { SignInContext } from './signInContext.ts';

interface SignInButtonProps {
  className: string;
  children: ReactNode;
}

/** Opens the sign-in dialog. Shows nothing where that isn't possible. */
export function SignInButton({ className, children }: SignInButtonProps) {
  const openSignIn = use(SignInContext);
  if (!openSignIn) return null;
  return (
    <button type="button" className={className} onClick={openSignIn}>
      {children}
    </button>
  );
}
