import type { TrackId } from '../lessons/tracks.ts';
import { LearnScreen } from './LearnScreen.tsx';
import { TrackScreen } from './TrackScreen.tsx';
import './learn.css';

/** The Learn page, or one subject's. Lessons open in PracticeSection, which has the editor. */
export default function LearnSection({ track }: { track?: TrackId | undefined }) {
  return track ? <TrackScreen key={track} track={track} /> : <LearnScreen />;
}
