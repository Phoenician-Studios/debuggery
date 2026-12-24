import { lazy, Suspense, useEffect, useState } from 'react';
import { FallbackBoundary } from './bug-hunt/FallbackBoundary.tsx';
import { browserStore, type KeyValueStore } from './bug-hunt/progress.ts';
import {
  incidentsHref,
  isHome,
  privacyHref,
  reviewsHref,
  useHash,
} from './bug-hunt/useHashRoute.ts';
import { parseDsaRoute } from './dsa/dsaRoute.ts';
import { LandingScreen } from './landing/LandingScreen.tsx';
import { loadLastView, saveLastView, viewAt, viewHrefs } from './level-list/lastView.ts';
import { Loading } from './Loading.tsx';
import { loadPageFile } from './loadPageFile.ts';
import { progressHref, shapeOf } from './menu/places.ts';
import { PlainHeader } from './menu/PlainHeader.tsx';
import { SiteFooter } from './menu/SiteFooter.tsx';
import { SiteHeader } from './menu/SiteHeader.tsx';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { labsHref, parsePracticeRoute } from './practice/practiceRoute.ts';
import { PrivacyScreen } from './privacy/PrivacyScreen.tsx';
import { useAccount, type Account } from './progress-sync/useAccount.ts';
import { parseFeedbackRoute } from './visitor-feedback/feedbackRoute.ts';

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
const InterviewSection = lazy(() =>
  loadPageFile('interview', () => import('./interviews/InterviewSection.tsx')),
);
const InterviewPracticeSection = lazy(() =>
  loadPageFile(
    'interview-practice',
    () => import('./interview-practice/InterviewPracticeSection.tsx'),
  ),
);
const LessonSection = lazy(() =>
  loadPageFile('lesson', () => import('./lessons/LessonSection.tsx')),
);
const ProblemsScreen = lazy(() =>
  loadPageFile('problems', () => import('./problems/ProblemsScreen.tsx')),
);
const DsaSection = lazy(() => loadPageFile('dsa', () => import('./dsa/DsaSection.tsx')));
const LearnSection = lazy(() => loadPageFile('learn', () => import('./learn/LearnSection.tsx')));

const IncidentsScreen = lazy(() =>
  loadPageFile('incidents', () => import('./incidents/IncidentsScreen.tsx')),
);
const ReviewsScreen = lazy(() =>
  loadPageFile('reviews', () => import('./reviews/ReviewsScreen.tsx')),
);
const LabsScreen = lazy(() => loadPageFile('labs', () => import('./blueprints/LabsScreen.tsx')));
const ProgressScreen = lazy(() =>
  loadPageFile('progress', () => import('./progress/ProgressScreen.tsx')),
);
const FeedbackScreen = lazy(() =>
  loadPageFile('feedback', () => import('./visitor-feedback/FeedbackScreen.tsx')),
);

export function App() {
  return (
    <LoadBoundary page={useHash()} isWholeSite>
      <Site />
    </LoadBoundary>
  );
}

function Site() {
  const [store] = useState(browserStore);
  const account = useAccount(store);
  const hash = useHash();
  const [lastView, setLastView] = useState(() => loadLastView(store));
  const view = viewAt(hash) ?? lastView;
  if (view !== lastView) setLastView(view);
  useEffect(() => saveLastView(store, lastView), [store, lastView]);
  const isLanding = isHome(hash);
  useEffect(() => {
    // Most people go from the home page to the map, so have it ready. If this fails, opening the map
    // tries again.
    if (isLanding) loadBugHunt().catch(() => undefined);
  }, [isLanding]);

  return (
    <>
      <FallbackBoundary fallback={<PlainHeader />}>
        <SiteHeader hash={hash} bugHuntHref={viewHrefs[lastView]} session={account.session} />
      </FallbackBoundary>
      <main>
        <LoadBoundary page={hash}>
          <Suspense fallback={<Loading shape={shapeOf(hash)} />}>
            <Page hash={hash} store={store} account={account} />
          </Suspense>
        </LoadBoundary>
      </main>
      <FallbackBoundary fallback={null}>
        <SiteFooter hash={hash} />
      </FallbackBoundary>
    </>
  );
}

interface PageProps {
  hash: string;
  store: KeyValueStore;
  account: Account;
}

/** The page at an address. Bug Hunt gets the ones nobody else claims, and says so when it's lost. */
function Page({ hash, store, account }: PageProps) {
  if (isHome(hash)) return <LandingScreen store={store} />;
  if (hash === incidentsHref) return <IncidentsScreen store={store} />;
  if (hash === reviewsHref) return <ReviewsScreen store={store} />;
  if (hash === labsHref) return <LabsScreen store={store} />;
  if (hash === progressHref) return <ProgressScreen store={store} account={account} />;
  if (hash === privacyHref) return <PrivacyScreen account={account} />;

  const feedbackRoute = parseFeedbackRoute(hash);
  if (feedbackRoute) return <FeedbackScreen key={hash} page={feedbackRoute.page} />;

  const dsaRoute = parseDsaRoute(hash);
  if (dsaRoute) return <DsaSection route={dsaRoute} store={store} />;

  const route = parsePracticeRoute(hash);
  switch (route?.screen) {
    case 'learn':
      return <LearnSection store={store} />;
    case 'track':
      return <LearnSection store={store} track={route.track} stage={route.stage} />;
    case 'lesson':
      return <LessonSection lessonId={route.lessonId} store={store} />;
    case 'problems':
      return <ProblemsScreen store={store} />;
    case 'problem':
      return <ProblemSection problemId={route.problemId} store={store} onProgress={account.save} />;
    case 'blueprint':
      return <BlueprintSection blueprintId={route.blueprintId} store={store} />;
    case 'interview-practice':
      return <InterviewPracticeSection store={store} />;
    case 'question':
      return <InterviewPracticeSection questionId={route.questionId} store={store} />;
    case 'interview':
      return <InterviewSection interviewId={route.interviewId} store={store} />;
    case undefined:
      return (
        <BugHunt
          store={store}
          storeVersion={account.storeVersion}
          onProgress={account.save}
          onReset={account.reset}
        />
      );
  }
}
