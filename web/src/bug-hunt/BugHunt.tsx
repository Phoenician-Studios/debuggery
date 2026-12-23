import { useEffect, useMemo, useState } from 'react';
import { earnedGalaxies, openGalaxiesFor } from '../galaxy/access.ts';
import { AdminScreen } from '../galaxy/AdminScreen.tsx';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { GalaxyScreen } from '../galaxy/GalaxyScreen.tsx';
import { nextStop } from '../galaxy/nextStop.ts';
import { loadTravelLog, persistTravelLog, withUnlocked } from '../galaxy/travelLog.ts';
import { findLevel, levels } from './catalog.ts';
import { LevelScreen } from './LevelScreen.tsx';
import {
  browserStore,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  withScore,
  type KeyValueStore,
} from './progress.ts';
import { galaxyHref, universeHref, useHashRoute } from './useHashRoute.ts';

const chart = chartGalaxies(chartedGalaxies, levels);

interface BugHuntProps {
  /** Where progress is kept. The browser's storage unless a test passes its own. */
  store?: KeyValueStore;
}

export function BugHunt({ store: givenStore }: BugHuntProps) {
  const route = useHashRoute();
  const [store] = useState(() => givenStore ?? browserStore());
  const [bestScores, setBestScores] = useState(() => loadBestScores(store));
  const [travelLog, setTravelLog] = useState(() =>
    // Scores from before the map existed can already have earned a galaxy.
    withUnlocked(loadTravelLog(store), earnedGalaxies(chart, bestScores)),
  );
  const [lastLevelId, setLastLevelId] = useState<string>();
  /** A star lit for the first time, until the map has shown it going off. */
  const [newlyLitLevelId, setNewlyLitLevelId] = useState<string>();
  const openGalaxies = useMemo(
    () => openGalaxiesFor(chart, bestScores, travelLog),
    [bestScores, travelLog],
  );

  useEffect(() => persistTravelLog(store, travelLog), [store, travelLog]);

  function recordSolve(levelId: string, score: number) {
    // Another tab may have saved progress since this one loaded, so fold that in first.
    const updated = withScore(mergeBestScores(loadBestScores(store), bestScores), levelId, score);
    setBestScores(updated);
    if (bestScores[levelId] === undefined) setNewlyLitLevelId(levelId);
    persistBestScores(store, updated);

    const unlocked = [...loadTravelLog(store).unlockedIds, ...earnedGalaxies(chart, updated)];
    setTravelLog(withUnlocked(travelLog, unlocked));
  }

  function resetProgress() {
    setBestScores({});
    persistBestScores(store, {});
    // Admin view is a setting, not progress, so it stays.
    setTravelLog({ ...travelLog, unlockedIds: [] });
  }

  if (route.screen === 'admin') {
    return (
      <AdminScreen
        isAdmin={travelLog.isAdmin}
        onChange={(isAdmin) => setTravelLog({ ...travelLog, isAdmin })}
      />
    );
  }

  if (route.screen === 'map') {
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
        hasProgress={Object.keys(bestScores).length > 0 || travelLog.unlockedIds.length > 0}
        onReset={resetProgress}
      />
    );
  }

  const level = findLevel(route.levelId);
  if (!level) {
    return (
      <p className="notice">
        There's no bug called “{route.levelId}”. <a href={universeHref}>See all bugs</a>.
      </p>
    );
  }
  if (lastLevelId !== level.id) setLastLevelId(level.id);
  const home = chart.find(({ stars }) => stars.some((star) => star.level === level));
  // A shared link can lead into a galaxy this player hasn't opened yet.
  const canGoHome = home && openGalaxies.includes(home.galaxy);
  return (
    <LevelScreen
      // A fresh round whenever the player switches Level.
      key={level.id}
      level={level}
      starColor={home?.constellation.color}
      wayBack={
        canGoHome
          ? { name: home.galaxy.name, href: galaxyHref(home.galaxy.id) }
          : { name: 'All galaxies', href: universeHref }
      }
      next={nextStop(chart, openGalaxies, bestScores, level.id)}
      onSolved={recordSolve}
    />
  );
}
