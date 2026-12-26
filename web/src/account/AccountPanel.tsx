import { accountHref } from '../addresses/hrefs.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { saveStatusText } from './saveStatusText.ts';
import { SignInButton } from './SignInButton.tsx';

interface AccountPanelProps {
  account: Pick<Account, 'session' | 'saveStatus'>;
}

/** Whether progress is saved to the account, or the way to get one. */
export function AccountPanel({ account: { session, saveStatus } }: AccountPanelProps) {
  if (!session?.player) {
    return <SignInButton className="text-button">Sign in to play on any device</SignInButton>;
  }
  return (
    <p className="account__note">
      {saveStatusText[saveStatus]} <a href={accountHref}>Your account</a>
    </p>
  );
}
