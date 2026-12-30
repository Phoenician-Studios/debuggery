import type { ClearableStore } from '../storage/store.ts';
import type { TrackId } from '../subjects/trackIds.ts';
import { loadRead } from '../lesson-links/readLessons.ts';
import { LearnScreen } from './LearnScreen.tsx';
import { TrackScreen } from './TrackScreen.tsx';
import './learn.css';

interface LearnSectionProps {
  /** The subject to show. Without one, it's the page with all of them. */
  track?: TrackId | undefined;
  /** The stage of that subject to open at. */
  stage?: string | undefined;
  store: ClearableStore;
}

/** The Learn page, or one subject's. Lessons open in LessonSection. */
export default function LearnSection({ track, stage, store }: LearnSectionProps) {
  const readIds = loadRead(store);
  if (!track) return <LearnScreen readIds={readIds} store={store} />;
  return <TrackScreen key={track} track={track} stageId={stage} readIds={readIds} />;
}
