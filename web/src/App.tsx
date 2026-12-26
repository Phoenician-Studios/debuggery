import { lazy, Suspense, useEffect, useReducer, useState } from 'react';
import { SignInProvider } from './account/SignInProvider.tsx';
import { loadChoice } from './interview-plan/choice.ts';
import { FallbackBoundary } from './bug-hunt/FallbackBoundary.tsx';
import { browserStore, type ClearableStore } from './bug-hunt/progress.ts';
import {
  incidentsHref,
  isHome,
  parseRoute,
  privacyHref,
  reviewsHref,
  universeHref,
  useAddress,
} from './bug-hunt/useHashRoute.ts';
import type { BuiltPage } from './builtPage.ts';
import { parseDsaRoute } from './dsa/dsaRoute.ts';
import { LandingScreen } from './landing/LandingScreen.tsx';
import { loadLastView, saveLastView, viewAt, viewHrefs } from './level-list/lastView.ts';
import { Loading } from './Loading.tsx';
import { loadPageFile } from './loadPageFile.ts';
import { accountHref, progressHref, shapeOf } from './menu/places.ts';
import { PlainHeader } from './menu/PlainHeader.tsx';
import { SiteFooter } from './menu/SiteFooter.tsx';
import { SiteHeader } from './menu/SiteHeader.tsx';
import { LostScreen } from './LostScreen.tsx';
import { MovedPage } from './MovedPage.tsx';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { labsHref, lessonHref, parsePracticeRoute } from './practice/practiceRoute.ts';
import { useAccount, type Account } from './progress-sync/useAccount.ts';
import { useIsTakenOver } from './useIsTakenOver.ts';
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
const InterviewPlanSection = lazy(() =>
  loadPageFile('interview-plan', () => import('./interview-plan/PlanSection.tsx')),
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
const AccountScreen = lazy(() =>
  loadPageFile('account', () => import('./account/AccountScreen.tsx')),
);
const PrivacyScreen = lazy(() =>
  loadPageFile('privacy', () => import('./privacy/PrivacyScreen.tsx')),
);
const FeedbackScreen = lazy(() =>
  loadPageFile('feedback', () => import('./visitor-feedback/FeedbackScreen.tsx')),
);

interface AppProps {
  /** The page that's in the HTML already, for the app to take over. */
  builtPage?: BuiltPage;
}

export function App({ builtPage }: AppProps) {
  const address = useAddress(builtPage?.address);
  return (
    <LoadBoundary page={address} isWholeSite>
      <Site address={address} builtPage={builtPage} />
    </LoadBoundary>
  );
}

function Site({ address, builtPage }: { address: string; builtPage: BuiltPage | undefined }) {
  const [store] = useState(browserStore);
  const account = useAccount(store);
  const isTakenOver = useIsTakenOver();
  const [lastView, setLastView] = useState(() => loadLastView(store));
  const view = viewAt(address) ?? lastView;
  if (view !== lastView) setLastView(view);
  useEffect(() => saveLastView(store, lastView), [store, lastView]);
  const isLanding = isHome(address);
  const hasPlan = isTakenOver && loadChoice(store) !== null;
  const bugHuntHref = isTakenOver ? viewHrefs[lastView] : universeHref;
  // A reset takes the plan away, and the header has to notice.
  const [, showPlanAgain] = useReducer((resets: number) => resets + 1, 0);
  const reset = () => {
    account.reset();
    showPlanAgain();
  };
  useEffect(() => {
    // Most people go from the home page to the map, so have it ready. If this fails, opening the map
    // tries again.
    if (isLanding) loadBugHunt().catch(() => undefined);
  }, [isLanding]);

  return (
    <SignInProvider address={address} session={account.session} store={store}>
      <FallbackBoundary fallback={<PlainHeader />}>
        <SiteHeader
          address={address}
          bugHuntHref={bugHuntHref}
          account={account}
          hasPlan={hasPlan}
        />
      </FallbackBoundary>
      <main>
        <LoadBoundary page={address}>
          <Suspense fallback={<Loading shape={shapeOf(address)} />}>
            {address === builtPage?.address ? (
              builtPage.render(store)
            ) : (
              <Page address={address} store={store} account={{ ...account, reset }} />
            )}
          </Suspense>
        </LoadBoundary>
      </main>
      <FallbackBoundary fallback={null}>
        <SiteFooter address={address} bugHuntHref={bugHuntHref} hasPlan={hasPlan} />
      </FallbackBoundary>
    </SignInProvider>
  );
}

interface PageProps {
  address: string;
  store: ClearableStore;
  account: Account;
}

/** The page at an address. Bug Hunt gets the ones nobody else claims. */
function Page({ address, store, account }: PageProps) {
  if (isHome(address)) return <LandingScreen store={store} />;
  if (address === incidentsHref) return <IncidentsScreen store={store} />;
  if (address === reviewsHref) return <ReviewsScreen store={store} />;
  if (address === labsHref) return <LabsScreen store={store} />;
  if (address === progressHref) return <ProgressScreen store={store} account={account} />;
  if (address === accountHref) return <AccountScreen account={account} />;
  if (address === privacyHref) return <PrivacyScreen />;

  const feedbackRoute = parseFeedbackRoute(address);
  if (feedbackRoute) return <FeedbackScreen key={address} page={feedbackRoute.page} />;

  const dsaRoute = parseDsaRoute(address);
  if (dsaRoute) return <DsaSection route={dsaRoute} store={store} />;

  const route = parsePracticeRoute(address);
  switch (route?.screen) {
    case 'learn':
      return <LearnSection store={store} />;
    case 'track':
      return <LearnSection store={store} track={route.track} stage={route.stage} />;
    case 'lesson':
      if (address.startsWith('/#')) return <MovedPage to={lessonHref(route.lessonId)} />;
      return <LessonSection lessonId={route.lessonId} store={store} />;
    case 'problems':
      return <ProblemsScreen store={store} />;
    case 'problem':
      return <ProblemSection problemId={route.problemId} store={store} onProgress={account.save} />;
    case 'blueprint':
      return <BlueprintSection blueprintId={route.blueprintId} store={store} />;
    case 'interview-practice':
      return <InterviewPracticeSection store={store} />;
    case 'interview-plan':
      return <InterviewPlanSection store={store} />;
    case 'question':
      return (
        <InterviewPracticeSection
          questionId={route.questionId}
          isInPlan={route.isInPlan}
          store={store}
        />
      );
    case 'interview':
      return <InterviewSection interviewId={route.interviewId} store={store} />;
    case undefined:
      // Known without Bug Hunt's files, so the page the build wrote for this stays on the screen.
      if (parseRoute(address).screen === 'lost') return <LostScreen />;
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
