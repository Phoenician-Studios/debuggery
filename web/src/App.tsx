import { lazy, Suspense, useState } from 'react';
import { AccountPanel } from './account/AccountPanel.tsx';
import { BugHunt } from './bug-hunt/BugHunt.tsx';
import { browserStore } from './bug-hunt/progress.ts';
import { privacyHref, universeHref, useHash } from './bug-hunt/useHashRoute.ts';
import { parseDsaRoute } from './dsa/dsaRoute.ts';
import { loadPageFile } from './loadPageFile.ts';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { learnHref, parsePracticeRoute, problemsHref } from './practice/practiceRoute.ts';
import { PrivacyScreen } from './privacy/PrivacyScreen.tsx';
import { useAccount } from './progress-sync/useAccount.ts';

// The editor is the biggest thing on the site. A Problem needs it at once, and a lesson can start
// without it.
const ProblemSection = lazy(() =>
  loadPageFile('problem', () => import('./problems/ProblemSection.tsx')),
);
const LessonSection = lazy(() =>
  loadPageFile('lesson', () => import('./lessons/LessonSection.tsx')),
);
const ProblemsScreen = lazy(() =>
  loadPageFile('problems', () => import('./problems/ProblemsScreen.tsx')),
);
const DsaSection = lazy(() => loadPageFile('dsa', () => import('./dsa/DsaSection.tsx')));
const LearnSection = lazy(() => loadPageFile('learn', () => import('./learn/LearnSection.tsx')));

export function App() {
  const [store] = useState(browserStore);
  const account = useAccount(store);
  const hash = useHash();
  const practiceRoute = parsePracticeRoute(hash);
  const dsaRoute = parseDsaRoute(hash);
  const isLearning =
    dsaRoute !== null ||
    (practiceRoute !== null && ['learn', 'track', 'lesson'].includes(practiceRoute.screen));
  const isPrivacy = hash === privacyHref;
  const isBugHunt = !practiceRoute && !dsaRoute && !isPrivacy;
  const links = [
    { name: 'Bug Hunt', href: universeHref, isCurrent: isBugHunt },
    { name: 'Problems', href: problemsHref, isCurrent: practiceRoute !== null && !isLearning },
    { name: 'Learn', href: learnHref, isCurrent: isLearning },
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
          <LoadBoundary page={hash}>
            <Suspense fallback={<p className="notice">Loading…</p>}>
              {dsaRoute ? (
                <DsaSection route={dsaRoute} store={store} />
              ) : practiceRoute?.screen === 'learn' || practiceRoute?.screen === 'track' ? (
                <LearnSection
                  store={store}
                  track={'track' in practiceRoute ? practiceRoute.track : undefined}
                />
              ) : practiceRoute?.screen === 'problems' ? (
                <ProblemsScreen store={store} />
              ) : practiceRoute?.screen === 'lesson' ? (
                <LessonSection lessonId={practiceRoute.lessonId} store={store} />
              ) : (
                practiceRoute && (
                  <ProblemSection
                    problemId={practiceRoute.problemId}
                    store={store}
                    onProgress={account.save}
                  />
                )
              )}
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
