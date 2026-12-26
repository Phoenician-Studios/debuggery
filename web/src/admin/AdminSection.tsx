import { Loading } from '../Loading.tsx';
import { LostScreen } from '../LostScreen.tsx';
import type { Account } from '../progress-sync/useAccount.ts';
import { useLoaded } from '../useLoaded.ts';
import { AdminScreen } from './AdminScreen.tsx';
import { askIsAdmin } from './adminApi.ts';

interface AdminSectionProps {
  account: Pick<Account, 'session'>;
}

/** The site's own pages. Anyone but an admin sees what an unknown address shows. */
export default function AdminSection({ account }: AdminSectionProps) {
  const isAdmin = useLoaded(askIsAdmin);
  // Null is an answer. Before there is one, only the server's answer counts.
  if (account.session?.player === null) return <LostScreen />;
  if (isAdmin === undefined) return <Loading shape="article" />;
  return isAdmin ? <AdminScreen /> : <LostScreen />;
}
