import { useState } from 'react';
import { findLevel, levels } from './catalog.ts';
import { LevelList } from './LevelList.tsx';
import { LevelScreen } from './LevelScreen.tsx';
import { loadBestScores, saveScore, type KeyValueStore } from './progress.ts';
import { levelListHref, useHashRoute } from './useHashRoute.ts';

interface BugHuntProps {
  /** Where best scores are kept. The browser's localStorage unless a test passes its own. */
  store?: KeyValueStore;
}

export function BugHunt({ store = window.localStorage }: BugHuntProps) {
  const route = useHashRoute();
  const [bestScores, setBestScores] = useState(() => loadBestScores(store));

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
      onSolved={(levelId, score) => setBestScores(saveScore(store, levelId, score))}
    />
  );
}
