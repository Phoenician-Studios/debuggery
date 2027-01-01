import { lazy, Suspense, useEffect, useReducer, useState, type JSX } from 'react';
import { SignInProvider } from './account/SignInProvider.tsx';
import { StandingNotice } from './account/StandingNotice.tsx';
import { loadChoice } from './interview-plan/choice.ts';
import { FallbackBoundary } from './practice/FallbackBoundary.tsx';
import { findLevel } from './catalog/levels.ts';
import { browserStore, type ClearableStore } from './storage/store.ts';
import { useAddress } from './addresses/currentAddress.ts';
import { universeHref } from './addresses/hrefs.ts';
import { placeOf } from './addresses/place.ts';
import { movedTo, routeAt, type Route } from './addresses/route.ts';
import { isAt, type BuiltPage } from './page-loading/builtPage.ts';
import { LandingScreen } from './landing/LandingScreen.tsx';
import { loadLastView, saveLastView, viewOf, viewHrefs } from './view-switch/lastView.ts';
import { Loading, type LoadingProps } from './Loading.tsx';
import { loadPageFile } from './page-loading/loadPageFile.ts';
import { PlainHeader } from './menu/PlainHeader.tsx';
import { SiteFooter } from './menu/SiteFooter.tsx';
import { SiteHeader } from './menu/SiteHeader.tsx';
import { LostScreen } from './page-loading/LostScreen.tsx';
import { MovedPage } from './page-loading/MovedPage.tsx';
import { SuggesterContext } from './next-step/suggesterContext.ts';
import { openedAt, saveLastOpened } from './player-progress/lastOpened.ts';
import { PlayAccessContext } from './play-access/playAccessContext.ts';
import { usePlayAccess } from './play-access/usePlayAccess.ts';
import { LoadBoundary } from './practice/LoadBoundary.tsx';
import { useAccount, type Account } from './account/useAccount.ts';
import { tellOthers, useSaved } from './storage/useSaved.ts';
import { suggester } from './suggestions/suggester.ts';
import { useIsTakenOver } from './useIsTakenOver.ts';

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
const PathSection = lazy(() => loadPageFile('path', () => import('./paths/PathSection.tsx')));
const ProblemsScreen = lazy(() =>
  loadPageFile('problems', () => import('./problems/ProblemsScreen.tsx')),
);
const DsaSection = lazy(() => loadPageFile('dsa', () => import('./dsa/DsaSection.tsx')));
const LearnSection = lazy(() => loadPageFile('learn', () => import('./learn/LearnSection.tsx')));

const IncidentsScreen = lazy(() =>
  loadPageFile('incidents', () => import('./incidents/IncidentsScreen.tsx')),
);
const IncidentSection = lazy(() =>
  loadPageFile('incident', () => import('./incidents/IncidentSection.tsx')),
);
const ReviewsScreen = lazy(() =>
  loadPageFile('reviews', () => import('./reviews/ReviewsScreen.tsx')),
);
const ReviewSection = lazy(() =>
  loadPageFile('review', () => import('./reviews/ReviewSection.tsx')),
);
const LabsScreen = lazy(() => loadPageFile('labs', () => import('./blueprints/LabsScreen.tsx')));
const ContinueScreen = lazy(() =>
  loadPageFile('continue', () => import('./continue/ContinueScreen.tsx')),
);
const ProgressScreen = lazy(() =>
  loadPageFile('progress', () => import('./progress/ProgressScreen.tsx')),
);
const ProfileScreen = lazy(() =>
  loadPageFile('profile', () => import('./profile/ProfileScreen.tsx')),
);
const SettingsScreen = lazy(() =>
  loadPageFile('settings', () => import('./settings/SettingsScreen.tsx')),
);
const AdminSection = lazy(() => loadPageFile('admin', () => import('./admin/AdminSection.tsx')));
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
  const player = account.session?.player ?? null;
  const access = usePlayAccess(address, account);
  const isTakenOver = useIsTakenOver();
  const route = routeAt(address);
  const openView = viewOf(route);
  const lastView = useSaved(store, loadLastView);
  useEffect(() => {
    if (!openView) return;
    saveLastView(store, openView);
    tellOthers();
  }, [store, openView]);
  useEffect(() => {
    const opened = openedAt(routeAt(address));
    if (opened) saveLastOpened(store, opened);
  }, [store, address]);
  const isLanding = route.screen === 'home';
  const hasPlan = isTakenOver && loadChoice(store) !== null;
  const bugHuntHref = isTakenOver ? viewHrefs[openView ?? lastView] : universeHref;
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
    <SignInProvider address={address} session={account.session}>
      <FallbackBoundary fallback={<PlainHeader />}>
        <SiteHeader
          address={address}
          bugHuntHref={bugHuntHref}
          account={account}
          hasPlan={hasPlan}
        />
      </FallbackBoundary>
      {player && <StandingNotice player={player} />}
      <main>
        <SuggesterContext value={suggester}>
          <PlayAccessContext value={access}>
            <LoadBoundary page={address}>
              <Suspense fallback={<Loading {...loadingAt(route)} />}>
                {builtPage && isAt(builtPage, address) ? (
                  builtPage.render({ store, route, onProgress: account.save })
                ) : (
                  <Page
                    route={route}
                    address={address}
                    store={store}
                    account={{ ...account, reset }}
                  />
                )}
              </Suspense>
            </LoadBoundary>
          </PlayAccessContext>
        </SuggesterContext>
      </main>
      <FallbackBoundary fallback={null}>
        <SiteFooter address={address} bugHuntHref={bugHuntHref} hasPlan={hasPlan} />
      </FallbackBoundary>
    </SignInProvider>
  );
}

/** What stands in for a page. The home page has every bug's title, so a bug can show its own. */
function loadingAt(route: Route): LoadingProps {
  const { loading } = placeOf(route);
  if (route.screen !== 'level') return loading;
  return { ...loading, title: findLevel(route.levelId)?.title };
}

interface PageProps {
  route: Route;
  address: string;
  store: ClearableStore;
  account: Account;
}

/** The page a route leads to. A kind of page that's missing here is a type error. */
function Page({ route, address, store, account }: PageProps): JSX.Element {
  const now = movedTo(address);
  if (now) return <MovedPage to={now} />;

  switch (route.screen) {
    case 'home':
      return <LandingScreen store={store} player={account.session?.player ?? null} />;
    case 'continue':
      return <ContinueScreen store={store} account={account} />;
    case 'map':
    case 'list':
    case 'level':
      return (
        <BugHunt
          route={route}
          store={store}
          storeVersion={account.storeVersion}
          onProgress={account.save}
          onReset={account.reset}
          canReset={account.session?.player?.standing !== 'blocked'}
        />
      );
    case 'incidents':
      return <IncidentsScreen store={store} />;
    case 'incident':
      return (
        <IncidentSection incidentId={route.incidentId} store={store} onProgress={account.save} />
      );
    case 'reviews':
      return <ReviewsScreen store={store} />;
    case 'review':
      return <ReviewSection reviewId={route.reviewId} store={store} onProgress={account.save} />;
    case 'labs':
      return <LabsScreen store={store} />;
    case 'blueprint':
      return <BlueprintSection blueprintId={route.blueprintId} store={store} />;
    case 'learn':
      return <LearnSection store={store} />;
    case 'track':
      return <LearnSection store={store} track={route.track} stage={route.stage} />;
    case 'path':
      return <PathSection pathId={route.pathId} store={store} />;
    case 'lesson':
      return <LessonSection lessonId={route.lessonId} language={route.language} store={store} />;
    case 'topics':
    case 'topic':
      return <DsaSection route={route} store={store} />;
    case 'problems':
      return <ProblemsScreen store={store} />;
    case 'problem':
      return <ProblemSection problemId={route.problemId} store={store} onProgress={account.save} />;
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
    case 'progress':
      return <ProgressScreen store={store} account={account} />;
    case 'profile':
      return <ProfileScreen store={store} account={account} />;
    case 'settings':
      return <SettingsScreen store={store} account={account} />;
    case 'admin':
      return <AdminSection page="totals" account={account} />;
    case 'admin-accounts':
      return <AdminSection page="accounts" account={account} />;
    case 'admin-account':
      return <AdminSection page="accounts" accountId={route.accountId} account={account} />;
    case 'admin-feedback':
      return <AdminSection page="feedback" account={account} />;
    case 'privacy':
      return <PrivacyScreen />;
    case 'feedback':
      return <FeedbackScreen key={address} page={route.page} />;
    case 'lost':
      return <LostScreen />;
  }
}
