import type { KeyValueStore } from '../bug-hunt/progress.ts';
import type { TrackId } from '../lessons/tracks.ts';
import { loadRead } from '../lessons/readLessons.ts';
import { LearnScreen } from './LearnScreen.tsx';
import { TrackScreen } from './TrackScreen.tsx';
import './learn.css';

interface LearnSectionProps {
  /** The subject to show. Without one, it's the page with all of them. */
  track?: TrackId | undefined;
  store: KeyValueStore;
}

/** The Learn page, or one subject's. Lessons open in PracticeSection, which has the editor. */
export default function LearnSection({ track, store }: LearnSectionProps) {
  const readIds = loadRead(store);
  if (!track) return <LearnScreen readIds={readIds} />;
  return <TrackScreen key={track} track={track} readIds={readIds} />;
}
