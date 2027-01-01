import { use, type ReactNode } from 'react';
import { SignInContext } from './signInContext.ts';

interface SignInButtonProps {
  className: string;
  children: ReactNode;
}

/** Opens the sign-in dialog. Shows nothing where that isn't possible. */
export function SignInButton({ className, children }: SignInButtonProps) {
  const signIn = use(SignInContext);
  if (!signIn) return null;
  return (
    <button type="button" className={className} onClick={signIn.open}>
      {children}
    </button>
  );
}
