import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Loading } from '../Loading.tsx';
import { earnedGalaxies, openGalaxiesFor } from '../galaxy/access.ts';
import { AdminScreen } from '../galaxy/AdminScreen.tsx';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies, findGalaxy } from '../galaxy/galaxies.ts';
import { GalaxyScreen } from '../galaxy/GalaxyScreen.tsx';
import { nextStop } from '../galaxy/nextStop.ts';
import { loadTravelLog, persistTravelLog, withUnlocked } from '../galaxy/travelLog.ts';
import { noProgress, replaceProgress } from '../progress-sync/browserProgress.ts';
import { loadSolvedBlueprints } from '../blueprints/solved.ts';
import { forgetBlueprints, startedBlueprintIds } from '../blueprints/startedBlueprints.ts';
import { forgetRead, loadRead } from '../lessons/readLessons.ts';
import { loadSolved } from '../problems/notebook.ts';
import { forgetCaseFiles, startedIncidentIds } from '../incidents/caseFile.ts';
import { findIncident } from '../incidents/catalog.ts';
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
  type KeyValueStore,
} from './progress.ts';
import { loadIsScored, saveIsScored } from './scoredChoice.ts';
import {
  galaxyHref,
  incidentsHref,
  levelHref,
  universeHref,
  parseRoute,
  useHash,
} from './useHashRoute.ts';

const LevelListScreen = lazy(() => import('../level-list/LevelListScreen.tsx'));
const IncidentPage = lazy(() => import('../incidents/IncidentPage.tsx'));

const chart = chartGalaxies(chartedGalaxies, levels);

interface BugHuntProps {
  /** Where progress is kept. The browser's storage unless a test passes its own. */
  store?: KeyValueStore;
  /** Goes up whenever the player's account or another tab changed the progress in the store. */
  storeVersion?: number;
  /** Called once new progress is in the store. */
  onProgress?: () => void;
  /** Called once the player's progress is cleared from the store. */
  onReset?: () => void;
  /** Signing in and out, shown under the list of galaxies. */
  account?: ReactNode;
}

function loadProgress(store: KeyValueStore) {
  const bestScores = loadBestScores(store);
  return {
    bestScores,
    // Scores from before the map existed can already have earned a galaxy.
    travelLog: withUnlocked(loadTravelLog(store), earnedGalaxies(chart, bestScores)),
  };
}

export function BugHunt({
  store: givenStore,
  storeVersion = 0,
  onProgress,
  onReset,
  account,
}: BugHuntProps) {
  const hash = useHash();
  const route = parseRoute(hash);
  const [store] = useState(() => givenStore ?? browserStore());
  const [bestScores, setBestScores] = useState(() => loadProgress(store).bestScores);
  const [travelLog, setTravelLog] = useState(() => loadProgress(store).travelLog);
  const [shownVersion, setShownVersion] = useState(storeVersion);
  if (shownVersion !== storeVersion) {
    const loaded = loadProgress(store);
    setShownVersion(storeVersion);
    setBestScores(loaded.bestScores);
    setTravelLog(loaded.travelLog);
  }
  const [chosenIsScored, setIsScored] = useState<boolean>();
  const isScored = chosenIsScored ?? loadIsScored(store, bestScores);
  const [lastLevelId, setLastLevelId] = useState<string>();
  /** The list with its filters, if the player came to a Level from there. */
  const [listHref, setListHref] = useState<string>();
  if (route.screen === 'list' && listHref !== hash) setListHref(hash);
  if (route.screen === 'map' && listHref) setListHref(undefined);
  /** A star lit for the first time, until the map has shown it going off. */
  const [newlyLitLevelId, setNewlyLitLevelId] = useState<string>();
  const openGalaxies = useMemo(
    () => openGalaxiesFor(chart, bestScores, travelLog),
    [bestScores, travelLog],
  );

  useEffect(() => persistTravelLog(store, travelLog), [store, travelLog]);

  /** Saves a Level's or an incident's score if it's the best yet, and returns all of them. */
  function saveScore(id: string, score: number) {
    // Another tab may have saved progress since this one loaded, so fold that in first.
    const updated = withScore(mergeBestScores(loadBestScores(store), bestScores), id, score);
    setBestScores(updated);
    persistBestScores(store, updated);
    return updated;
  }

  /** An incident isn't a Star, so it lights nothing and opens no galaxy. */
  function recordResolved(incidentId: string, score: number) {
    saveScore(incidentId, score);
    onProgress?.();
  }

  function recordSolve(levelId: string, score: number) {
    if (bestScores[levelId] === undefined) setNewlyLitLevelId(levelId);
    const updated = saveScore(levelId, score);

    const unlocked = [...loadTravelLog(store).unlockedIds, ...earnedGalaxies(chart, updated)];
    const updatedLog = withUnlocked(travelLog, unlocked);
    setTravelLog(updatedLog);
    persistTravelLog(store, updatedLog);
    onProgress?.();
  }

  function resetProgress() {
    replaceProgress(store, noProgress);
    forgetRead(store);
    forgetCaseFiles(store);
    forgetBlueprints(store);
    setBestScores({});
    // Admin view is a setting, not progress, so it stays.
    setTravelLog({ ...travelLog, unlockedIds: [] });
    onReset?.();
  }

  if (route.screen === 'admin') {
    return (
      <AdminScreen
        chart={chart}
        isAdmin={travelLog.isAdmin}
        onChange={(isAdmin) => setTravelLog({ ...travelLog, isAdmin })}
      />
    );
  }

  if (route.screen === 'lost') return <LostScreen />;

  if (route.screen === 'list') {
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading shape="list" />}>
          <LevelListScreen
            chart={chart}
            openGalaxies={openGalaxies}
            bestScores={bestScores}
            cameFromLevelId={lastLevelId}
          />
        </Suspense>
      </LoadBoundary>
    );
  }

  if (route.screen === 'map') {
    if (route.galaxyId && !findGalaxy(route.galaxyId)) {
      return <LostScreen message={`There’s no galaxy called “${route.galaxyId}”.`} />;
    }
    return (
      <GalaxyScreen
        chart={chart}
        openGalaxies={openGalaxies}
        bestScores={bestScores}
        galaxyId={route.galaxyId}
        cameFromLevelId={lastLevelId}
        newlyLitLevelId={newlyLitLevelId}
        onIgnite={() => setNewlyLitLevelId(undefined)}
        isAdmin={travelLog.isAdmin}
        hasProgress={
          Object.keys(bestScores).length > 0 ||
          travelLog.unlockedIds.length > 0 ||
          loadSolved(store).length > 0 ||
          loadRead(store).length > 0 ||
          startedIncidentIds(store).length > 0 ||
          loadSolvedBlueprints(store).length > 0 ||
          startedBlueprintIds(store).length > 0
        }
        onReset={resetProgress}
        account={account}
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
            onResolved={recordResolved}
          />
        </Suspense>
      </LoadBoundary>
    );
  }

  const level = findLevel(route.levelId);
  if (!level) {
    return <LostScreen message={`There’s no bug called “${route.levelId}”.`} />;
  }
  if (lastLevelId !== level.id) setLastLevelId(level.id);
  const home = chart.find(({ stars }) => stars.some((star) => star.level === level));
  // A shared link can lead into a galaxy this player hasn't opened yet.
  const canGoHome = home && openGalaxies.includes(home.galaxy);
  const wayToMap = canGoHome
    ? { name: home.galaxy.name, href: galaxyHref(home.galaxy.id) }
    : { name: 'All galaxies', href: universeHref };
  return (
    <LevelPage
      // A fresh round whenever the player switches Level.
      key={level.id}
      level={level}
      wayBack={listHref ? { name: 'All bugs', href: listHref } : wayToMap}
      next={nextStop(chart, openGalaxies, bestScores, level.id)}
      startsScored={isScored}
      onScoredChange={(choice) => {
        setIsScored(choice);
        saveIsScored(store, choice);
      }}
      onSolved={recordSolve}
    />
  );
}
