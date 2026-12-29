import type { Account } from '../account/useAccount.ts';
import { Loading } from '../Loading.tsx';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { useLoaded } from '../useLoaded.ts';
import { askIsAdmin } from './adminApi.ts';
import type { AdminPage } from './AdminNav.tsx';
import { AdminScreen } from './AdminScreen.tsx';
import { FeedbackInbox } from './FeedbackInbox.tsx';

interface AdminSectionProps {
  page: AdminPage;
  account: Pick<Account, 'session'>;
}

/** The site's own pages. Anyone but an admin sees what an unknown address shows. */
export default function AdminSection({ page, account }: AdminSectionProps) {
  const isAdmin = useLoaded(askIsAdmin);
  // Null is an answer. Before there is one, only the server's answer counts.
  if (account.session?.player === null) return <LostScreen />;
  if (isAdmin === undefined) return <Loading shape="article" />;
  if (!isAdmin) return <LostScreen />;
  return page === 'feedback' ? <FeedbackInbox /> : <AdminScreen />;
}
