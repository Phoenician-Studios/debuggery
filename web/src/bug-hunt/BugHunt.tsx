import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { lazy, Suspense, useState } from 'react';
import { Loading } from '../Loading.tsx';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies, findGalaxy } from '../galaxy/galaxies.ts';
import { GalaxyScreen } from '../galaxy/GalaxyScreen.tsx';
import { nextStop } from '../galaxy/nextStop.ts';
import { Starlight } from '../galaxy/Starlight.tsx';
import { noProgress, replaceProgress } from '../progress-sync/browserProgress.ts';
import { loadSolvedBlueprints } from '../blueprints/solved.ts';
import { forgetBlueprints, startedBlueprintIds } from '../blueprints/startedBlueprints.ts';
import { loadChoice, saveChoice } from '../interview-plan/choice.ts';
import { forgetMarks, hasMarks } from '../interview-practice/selfMarks.ts';
import { forgetRead, loadRead } from '../lessons/readLessons.ts';
import { forgetDrafts, hasDrafts, loadSolved } from '../problems/notebook.ts';
import { forgetInterviews, startedInterviewIds } from '../interviews/answers.ts';
import { forgetCaseFiles, startedIncidentIds } from '../incidents/caseFile.ts';
import { findIncident } from '../incidents/catalog.ts';
import { loadPageFile } from '../loadPageFile.ts';
import { findReview } from '../reviews/catalog.ts';
import { forgetReviews, startedReviewIds } from '../reviews/savedReviews.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { findLevel, levels } from './catalog.ts';
import { LostScreen } from '../LostScreen.tsx';
import { LevelPage } from './LevelPage.tsx';
import {
  browserStore,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  withScore,
  type ClearableStore,
} from './progress.ts';
import { loadIsScored, offersScore, saveIsScored } from './scoredChoice.ts';
import {
  galaxyHref,
  incidentsHref,
  reviewsHref,
  levelHref,
  levelListHref,
  universeHref,
  parseRoute,
  useAddress,
} from './useHashRoute.ts';

const AdminScreen = lazy(() => loadPageFile('admin', () => import('../galaxy/AdminScreen.tsx')));
const LevelListScreen = lazy(() =>
  loadPageFile('level-list', () => import('../level-list/LevelListScreen.tsx')),
);
const IncidentPage = lazy(() =>
  loadPageFile('incident', () => import('../incidents/IncidentPage.tsx')),
);
const ReviewPage = lazy(() => loadPageFile('review', () => import('../reviews/ReviewPage.tsx')));

const chart = chartGalaxies(chartedGalaxies, levels);

interface BugHuntProps {
  /** Where progress is kept. The browser's storage unless a test passes its own. */
  store?: ClearableStore;
  /** Goes up whenever the player's account or another tab changed the progress in the store. */
  storeVersion?: number;
  /** Called once new progress is in the store. */
  onProgress?: () => void;
  /** Called once the player's progress is cleared from the store. */
  onReset?: () => void;
}

export function BugHunt({
  store: givenStore,
  storeVersion = 0,
  onProgress,
  onReset,
}: BugHuntProps) {
  const address = useAddress();
  const route = parseRoute(address);
  const [store] = useState(() => givenStore ?? browserStore());
  const [bestScores, setBestScores] = useState(() => loadBestScores(store));
  const [shownVersion, setShownVersion] = useState(storeVersion);
  if (shownVersion !== storeVersion) {
    setShownVersion(storeVersion);
    setBestScores(loadBestScores(store));
  }
  const [chosenIsScored, setIsScored] = useState<boolean>();
  const isScored = chosenIsScored ?? loadIsScored(store, bestScores);
  const [lastLevelId, setLastLevelId] = useState<string>();
  /** The list with its filters, if the player came to a Level from there. */
  const [listHref, setListHref] = useState<string>();
  if (route.screen === 'list' && listHref !== address) setListHref(address);
  if (route.screen === 'map' && listHref) setListHref(undefined);
  /** A star lit for the first time, until the map has shown it going off. */
  const [newlyLitLevelId, setNewlyLitLevelId] = useState<string>();

  /** The Level the player just flew to, whose star is still shining. */
  const [landedLevelId, setLandedLevelId] = useState<string>();

  /** Saves the score of a Level, an incident or a code review if it's the best yet. */
  function saveScore(id: string, score: number) {
    // Another tab may have saved progress since this one loaded, so fold that in first.
    const updated = withScore(mergeBestScores(loadBestScores(store), bestScores), id, score);
    setBestScores(updated);
    persistBestScores(store, updated);
  }

  /** Incidents and code reviews have no Star, so they light nothing. */
  function recordFinished(id: string, score: number) {
    countSolve(store, id);
    saveScore(id, score);
    onProgress?.();
  }

  function recordSolve(levelId: string, score: number) {
    countSolve(store, levelId);
    if (bestScores[levelId] === undefined) setNewlyLitLevelId(levelId);
    saveScore(levelId, score);
    onProgress?.();
  }

  function rememberIsScored(choice: boolean) {
    setIsScored(choice);
    saveIsScored(store, choice);
  }

  function resetProgress() {
    replaceProgress(store, noProgress);
    forgetDrafts(store);
    forgetRead(store);
    forgetCaseFiles(store);
    forgetReviews(store);
    forgetBlueprints(store);
    forgetInterviews(store);
    forgetMarks(store);
    saveChoice(store, null);
    setBestScores({});
    onReset?.();
  }

  if (route.screen === 'admin') {
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading shape="article" />}>
          <AdminScreen chart={chart} />
        </Suspense>
      </LoadBoundary>
    );
  }

  if (route.screen === 'lost') return <LostScreen />;

  if (route.screen === 'list') {
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading shape="list" />}>
          <LevelListScreen chart={chart} bestScores={bestScores} cameFromLevelId={lastLevelId} />
        </Suspense>
      </LoadBoundary>
    );
  }

  if (route.screen === 'map') {
    if (route.galaxyId && !findGalaxy(route.galaxyId)) {
      return (
        <LostScreen
          message={`There’s no galaxy called “${route.galaxyId}”.`}
          nearby={{ name: 'Bug Hunt', href: universeHref }}
        />
      );
    }
    return (
      <GalaxyScreen
        chart={chart}
        bestScores={bestScores}
        galaxyId={route.galaxyId}
        cameFromLevelId={lastLevelId}
        newlyLitLevelId={newlyLitLevelId}
        onIgnite={() => setNewlyLitLevelId(undefined)}
        onLand={setLandedLevelId}
        hasProgress={
          Object.keys(bestScores).length > 0 ||
          loadSolved(store).length > 0 ||
          hasDrafts(store) ||
          loadRead(store).length > 0 ||
          startedIncidentIds(store).length > 0 ||
          startedReviewIds(store).length > 0 ||
          loadSolvedBlueprints(store).length > 0 ||
          startedBlueprintIds(store).length > 0 ||
          startedInterviewIds(store).length > 0 ||
          hasMarks(store) ||
          loadChoice(store) !== null
        }
        onReset={resetProgress}
      />
    );
  }

  if (route.screen === 'incident') {
    const incident = findIncident(route.incidentId);
    if (!incident) {
      return (
        <LostScreen
          message={`There’s no incident called “${route.incidentId}”.`}
          nearby={{ name: 'All incidents', href: incidentsHref }}
        />
      );
    }
    const easierBug = levels.find(
      ({ id, difficulty }) => difficulty === 'easy' && bestScores[id] === undefined,
    );
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading shape="workspace" />}>
          <IncidentPage
            key={incident.id}
            incidentId={incident.id}
            store={store}
            wayBack={{ name: 'All incidents', href: incidentsHref }}
            easierBug={easierBug ? { href: levelHref(easierBug.id) } : null}
            onAction={() => countStart(store, incident.id)}
            onResolved={recordFinished}
          />
        </Suspense>
      </LoadBoundary>
    );
  }

  if (route.screen === 'review') {
    const review = findReview(route.reviewId);
    const wayBack = { name: 'All code reviews', href: reviewsHref };
    if (!review) {
      return (
        <LostScreen
          message={`There’s no code review called “${route.reviewId}”.`}
          nearby={wayBack}
        />
      );
    }
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading shape="workspace" />}>
          <ReviewPage
            key={review.id}
            reviewId={review.id}
            store={store}
            wayBack={wayBack}
            startsScored={isScored}
            offersScore={offersScore(isScored, bestScores)}
            onScoredChange={rememberIsScored}
            onAction={() => countStart(store, review.id)}
            onSent={recordFinished}
          />
        </Suspense>
      </LoadBoundary>
    );
  }

  const level = findLevel(route.levelId);
  if (!level) {
    return (
      <LostScreen
        message={`There’s no bug called “${route.levelId}”.`}
        nearby={{ name: 'All bugs', href: levelListHref }}
      />
    );
  }
  if (lastLevelId !== level.id) setLastLevelId(level.id);
  const home = chart.find(({ stars }) => stars.some((star) => star.level === level));
  const wayToMap = home
    ? { name: home.galaxy.name, href: galaxyHref(home.galaxy.id) }
    : { name: 'All galaxies', href: universeHref };
  return (
    <>
      {landedLevelId === level.id && (
        <Starlight
          difficulty={level.difficulty}
          phase="fading"
          onDone={() => setLandedLevelId(undefined)}
        />
      )}
      <LevelPage
        // A fresh round whenever the player switches Level.
        key={level.id}
        level={level}
        wayBack={listHref ? { name: 'All bugs', href: listHref } : wayToMap}
        next={nextStop(chart, bestScores, level.id)}
        startsScored={isScored}
        offersScore={offersScore(isScored, bestScores)}
        onScoredChange={rememberIsScored}
        onAction={() => countStart(store, level.id)}
        onSolved={recordSolve}
      />
    </>
  );
}
