import { useState } from 'react';
import { findLevel, levels } from './catalog.ts';
import { LevelList } from './LevelList.tsx';
import { LevelScreen } from './LevelScreen.tsx';
import {
  browserStore,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  withScore,
  type KeyValueStore,
} from './progress.ts';
import { levelListHref, useHashRoute } from './useHashRoute.ts';

interface BugHuntProps {
  /** Where best scores are kept. The browser's storage unless a test passes its own. */
  store?: KeyValueStore;
}

export function BugHunt({ store: givenStore }: BugHuntProps) {
  const route = useHashRoute();
  const [store] = useState(() => givenStore ?? browserStore());
  const [bestScores, setBestScores] = useState(() => loadBestScores(store));

  function recordSolve(levelId: string, score: number) {
    // Another tab may have saved scores since this one loaded, so fold those in first.
    const saved = loadBestScores(store);
    const updated = withScore(mergeBestScores(saved, bestScores), levelId, score);
    setBestScores(updated);
    persistBestScores(store, updated);
  }

  if (route.screen === 'level-list') {
    return <LevelList levels={levels} bestScores={bestScores} />;
  }

  const level = findLevel(route.levelId);
  if (!level) {
    return (
      <p>
        There's no bug called “{route.levelId}”. <a href={levelListHref}>See all bugs</a>.
      </p>
    );
  }
  return (
    <LevelScreen
      // A fresh round whenever the player switches Level.
      key={level.id}
      level={level}
      onSolved={recordSolve}
    />
  );
}
