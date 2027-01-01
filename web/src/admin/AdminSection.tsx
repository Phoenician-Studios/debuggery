import type { Account } from '../account/useAccount.ts';
import { Loading } from '../Loading.tsx';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { useLoaded } from '../useLoaded.ts';
import { AccountScreen } from './AccountScreen.tsx';
import { AccountsScreen } from './AccountsScreen.tsx';
import { askIsAdmin } from './adminApi.ts';
import type { AdminPage } from './AdminNav.tsx';
import { AdminScreen } from './AdminScreen.tsx';
import { FeedbackInbox } from './FeedbackInbox.tsx';

interface AdminSectionProps {
  page: AdminPage;
  /** Opens one of the accounts instead of the list. */
  accountId?: string;
  account: Pick<Account, 'session'>;
}

/** The site's own pages. Anyone but an admin sees what an unknown address shows. */
export default function AdminSection({ page, accountId, account }: AdminSectionProps) {
  const isAdmin = useLoaded(askIsAdmin);
  // Null is an answer. Before there is one, only the server's answer counts.
  if (account.session?.player === null) return <LostScreen />;
  if (isAdmin === undefined) return <Loading shape="article" />;
  if (!isAdmin) return <LostScreen />;
  switch (page) {
    case 'totals':
      return <AdminScreen />;
    case 'accounts':
      return accountId === undefined ? (
        <AccountsScreen />
      ) : (
        <AccountScreen key={accountId} accountId={accountId} />
      );
    case 'feedback':
      return <FeedbackInbox />;
  }
}
