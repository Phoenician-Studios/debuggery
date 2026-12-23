import { lazy, Suspense, useEffect, useState } from 'react';
import { AccountPanel } from './account/AccountPanel.tsx';
import { browserStore } from './bug-hunt/progress.ts';
import { homeHref, isHome, privacyHref, universeHref, useHash } from './bug-hunt/useHashRoute.ts';
import { parseDsaRoute } from './dsa/dsaRoute.ts';
import { LandingScreen } from './landing/LandingScreen.tsx';
import { loadPageFile } from './loadPageFile.ts';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { learnHref, parsePracticeRoute, problemsHref } from './practice/practiceRoute.ts';
import { PrivacyScreen } from './privacy/PrivacyScreen.tsx';
import { useAccount } from './progress-sync/useAccount.ts';

const loadBugHunt = () => import('./bug-hunt/BugHunt.tsx');
const BugHunt = lazy(() =>
  loadPageFile('bug-hunt', async () => ({ default: (await loadBugHunt()).BugHunt })),
);
// The editor is the biggest thing on the site. A Problem needs it at once, and a lesson can start
// without it.
const ProblemSection = lazy(() =>
  loadPageFile('problem', () => import('./problems/ProblemSection.tsx')),
);
const BlueprintSection = lazy(() =>
  loadPageFile('blueprint', () => import('./blueprints/BlueprintSection.tsx')),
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
  const isLanding = isHome(hash);
  const isBugHunt = !practiceRoute && !dsaRoute && !isPrivacy && !isLanding;
  useEffect(() => {
    // Most people go from the home page to the map, so have it ready. If this fails, opening the map
    // tries again.
    if (isLanding) loadBugHunt().catch(() => undefined);
  }, [isLanding]);

  const links = [
    { name: 'Bug Hunt', href: universeHref, isCurrent: isBugHunt },
    { name: 'Problems', href: problemsHref, isCurrent: practiceRoute !== null && !isLearning },
    { name: 'Learn', href: learnHref, isCurrent: isLearning },
  ];

  return (
    <>
      <header className="site-header">
        <a className="site-header__name" href={homeHref}>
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
                  stage={'track' in practiceRoute ? practiceRoute.stage : undefined}
                />
              ) : practiceRoute?.screen === 'problems' ? (
                <ProblemsScreen store={store} />
              ) : practiceRoute?.screen === 'blueprint' ? (
                <BlueprintSection blueprintId={practiceRoute.blueprintId} store={store} />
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
        ) : isLanding ? (
          <LandingScreen store={store} />
        ) : (
          <LoadBoundary page={hash}>
            <Suspense fallback={<p className="notice">Loading…</p>}>
              <BugHunt
                store={store}
                storeVersion={account.storeVersion}
                onProgress={account.save}
                onReset={account.reset}
                account={<AccountPanel account={account} />}
              />
            </Suspense>
          </LoadBoundary>
        )}
      </main>
    </>
  );
}
