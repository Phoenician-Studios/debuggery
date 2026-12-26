import { homeHref, interviewPlanHref } from '../addresses/hrefs.ts';
import { placeOf } from '../addresses/place.ts';
import { routeAt } from '../addresses/route.ts';
import { sections } from './sections.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { HeaderAccount } from './HeaderAccount.tsx';
import { SectionIcon } from './SectionIcon.tsx';

interface SiteHeaderProps {
  address: string;
  /** Where Bug Hunt opens: the galaxy, or the list for someone who used that last. */
  bugHuntHref: string;
  account: Pick<Account, 'session' | 'signOut'>;
  /** The player has an interview plan to go back to. */
  hasPlan: boolean;
}

/** The logo, the menu and the player's account. On a phone the menu is a bar at the bottom of the screen. */
export function SiteHeader({ address, bugHuntHref, account, hasPlan }: SiteHeaderProps) {
  const { section, loading } = placeOf(routeAt(address));
  return (
    <header className="site-header" data-workspace={loading.shape === 'workspace'}>
      <a className="site-header__name" href={homeHref}>
        Debuggery
      </a>
      <nav className="site-header__nav" aria-label="Main">
        {sections.map(({ id, name, href }) => (
          <a
            key={id}
            href={id === 'bug-hunt' ? bugHuntHref : href}
            aria-current={id === section ? 'true' : undefined}
          >
            <SectionIcon section={id} />
            {name}
          </a>
        ))}
      </nav>
      {hasPlan && address !== interviewPlanHref && (
        <a className="site-header__plan" href={interviewPlanHref}>
          <span className="visually-hidden">Interview</span> Plan
        </a>
      )}
      <HeaderAccount account={account} />
    </header>
  );
}
