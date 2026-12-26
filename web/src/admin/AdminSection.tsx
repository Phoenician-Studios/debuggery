import type { JSX } from 'react';
import { Loading } from '../Loading.tsx';
import { LostScreen } from '../LostScreen.tsx';
import type { Account } from '../progress-sync/useAccount.ts';
import { useLoaded } from '../useLoaded.ts';
import { askIsAdmin } from './adminApi.ts';
import type { AdminPage } from './AdminNav.tsx';
import { AdminScreen } from './AdminScreen.tsx';
import { FeedbackInbox } from './FeedbackInbox.tsx';
import { SupportInbox } from './SupportInbox.tsx';

interface AdminSectionProps {
  page: AdminPage;
  account: Pick<Account, 'session'>;
}

const pages: Readonly<Record<AdminPage, JSX.Element>> = {
  totals: <AdminScreen />,
  feedback: <FeedbackInbox />,
  support: <SupportInbox />,
};

/** The site's own pages. Anyone but an admin sees what an unknown address shows. */
export default function AdminSection({ page, account }: AdminSectionProps) {
  const isAdmin = useLoaded(askIsAdmin);
  // Null is an answer. Before there is one, only the server's answer counts.
  if (account.session?.player === null) return <LostScreen />;
  if (isAdmin === undefined) return <Loading shape="article" />;
  if (!isAdmin) return <LostScreen />;
  return pages[page];
}
