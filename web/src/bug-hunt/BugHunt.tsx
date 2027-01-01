import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { lazy, Suspense, useState } from 'react';
import { Loading } from '../Loading.tsx';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies, findGalaxy } from '../galaxy/galaxies.ts';
import { GalaxyScreen } from '../galaxy/GalaxyScreen.tsx';
import { nextStop } from '../galaxy/nextStop.ts';
import { Starlight } from '../galaxy/Starlight.tsx';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { ListNav } from '../list-nav/ListNav.tsx';
import { findLevel, levels } from '../catalog/levels.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { LateResetProgress } from './LateResetProgress.tsx';
import { LevelPage } from './LevelPage.tsx';
import { levelsAround, type OpenedList } from '../level-list/levelsAround.ts';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import {
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  withScore,
} from '../best-scores/bestScores.ts';
import { offersScore } from '../scored-rounds/scoredChoice.ts';
import { useIsScored } from '../scored-rounds/useIsScored.ts';
import { levelHref, levelListHref, universeHref } from '../addresses/hrefs.ts';
import { placeOf } from '../addresses/place.ts';
import type { Route } from '../addresses/route.ts';

const LevelListScreen = lazy(() =>
  loadPageFile('level-list', () => import('../level-list/LevelListScreen.tsx')),
);

const chart = chartGalaxies(chartedGalaxies, levels);

interface BugHuntProps {
  route: Extract<Route, { screen: 'map' | 'list' | 'level' }>;
  /** Where progress is kept. The browser's storage unless a test passes its own. */
  store?: ClearableStore;
  /** Goes up whenever the player's account or another tab changed the progress in the store. */
  storeVersion?: number;
  /** Called once new progress is in the store. */
  onProgress?: () => void;
  /** Called once the player's progress is cleared from the store. */
  onReset?: () => void;
  /** Off for an account that a reset wouldn't clear. */
  canReset?: boolean;
}

export function BugHunt({
  route,
  store: givenStore,
  storeVersion = 0,
  onProgress,
  onReset,
  canReset = true,
}: BugHuntProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const [bestScores, setBestScores] = useState(() => loadBestScores(store));
  const [shownVersion, setShownVersion] = useState(storeVersion);
  if (shownVersion !== storeVersion) {
    setShownVersion(storeVersion);
    setBestScores(loadBestScores(store));
  }
  const [isScored, chooseIsScored] = useIsScored(store, bestScores);
  const [lastLevelId, setLastLevelId] = useState<string>();
  const [openedList, setOpenedList] = useState<OpenedList>();
  if (route.screen === 'map' && openedList) setOpenedList(undefined);
  /** A star lit for the first time, until the map has shown it going off. */
  const [newlyLitLevelId, setNewlyLitLevelId] = useState<string>();

  /** The Level the player just flew to, whose star is still shining. */
  const [landedLevelId, setLandedLevelId] = useState<string>();

  const isDone = (id: string) => bestScores[id] !== undefined;

  function recordSolve(levelId: string, score: number) {
    countSolve(store, levelId);
    if (bestScores[levelId] === undefined) setNewlyLitLevelId(levelId);
    // Another tab may have saved progress since this one loaded, so fold that in first.
    const updated = withScore(mergeBestScores(loadBestScores(store), bestScores), levelId, score);
    setBestScores(updated);
    persistBestScores(store, updated);
    onProgress?.();
  }

  /** The store is empty by now. This puts out the stars before the rest of the site hears of it. */
  function showReset() {
    setBestScores({});
    onReset?.();
  }

  if (route.screen === 'list') {
    return (
      <LoadBoundary>
        <Suspense fallback={<Loading {...placeOf(route).loading} />}>
          <LevelListScreen
            chart={chart}
            bestScores={bestScores}
            cameFromLevelId={lastLevelId}
            onOpen={setOpenedList}
          />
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
        reset={canReset && <LateResetProgress store={store} onReset={showReset} />}
      />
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
  return (
    <>
      {landedLevelId === level.id && (
        <Starlight
          difficulty={level.difficulty}
          phase="fading"
          onDone={() => setLandedLevelId(undefined)}
        />
      )}
      <ListNav
        key={`nav-${level.id}`}
        list={{
          ...levelsAround(level.id, chart, openedList),
          hrefOf: levelHref,
          isDone,
          doneWord: 'Solved',
        }}
        currentId={level.id}
      />
      <LevelPage
        // A fresh round whenever the player switches Level.
        key={level.id}
        level={level}
        next={nextStop(chart, bestScores, level.id)}
        store={store}
        startsScored={isScored}
        offersScore={offersScore(isScored, bestScores)}
        onScoredChange={chooseIsScored}
        onAction={() => countStart(store, level.id)}
        onSolved={recordSolve}
      />
    </>
  );
}
