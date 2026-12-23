import { lazy, Suspense, useState } from 'react';
import { AccountPanel } from './account/AccountPanel.tsx';
import { BugHunt } from './bug-hunt/BugHunt.tsx';
import { browserStore } from './bug-hunt/progress.ts';
import { privacyHref, universeHref, useHash } from './bug-hunt/useHashRoute.ts';
import { parseDsaRoute } from './dsa/dsaRoute.ts';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { lessonsHref, parsePracticeRoute, problemsHref } from './practice/practiceRoute.ts';
import { PrivacyScreen } from './privacy/PrivacyScreen.tsx';
import { useAccount } from './progress-sync/useAccount.ts';

// The editor is the biggest thing on the site, and Bug Hunt has no use for it.
const PracticeSection = lazy(() => import('./practice/PracticeSection.tsx'));
const DsaSection = lazy(() => import('./dsa/DsaSection.tsx'));

export function App() {
  const [store] = useState(browserStore);
  const account = useAccount(store);
  const hash = useHash();
  const practiceRoute = parsePracticeRoute(hash);
  const dsaRoute = parseDsaRoute(hash);
  const isPrivacy = hash === privacyHref;
  const isBugHunt = !practiceRoute && !dsaRoute && !isPrivacy;
  const links = [
    { name: 'Bug Hunt', href: universeHref, isCurrent: isBugHunt },
    { name: 'Problems', href: problemsHref, isCurrent: hash.startsWith(problemsHref) },
    {
      name: 'Lessons',
      href: lessonsHref,
      isCurrent: hash.startsWith(lessonsHref) || dsaRoute !== null,
    },
  ];

  return (
    <>
      <header className="site-header">
        <a className="site-header__name" href={universeHref}>
          Debuggery
        </a>
        <nav className="site-header__nav" aria-label="Main">
          {links.map(({ name, href, isCurrent }) => (
            <a key={name} href={href} aria-current={isCurrent ? 'true' : undefined}>
              {name}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {practiceRoute || dsaRoute ? (
          <LoadBoundary>
            <Suspense fallback={<p className="notice">Loading…</p>}>
              {practiceRoute && (
                <PracticeSection route={practiceRoute} store={store} onProgress={account.save} />
              )}
              {dsaRoute && <DsaSection route={dsaRoute} store={store} />}
            </Suspense>
          </LoadBoundary>
        ) : isPrivacy ? (
          <PrivacyScreen account={account} />
        ) : (
          <BugHunt
            store={store}
            storeVersion={account.storeVersion}
            onProgress={account.save}
            onReset={account.reset}
            account={<AccountPanel account={account} />}
          />
        )}
      </main>
    </>
  );
}
