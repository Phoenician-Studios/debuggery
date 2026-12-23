import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { LevelScreen, type LevelScreenProps } from './LevelScreen.tsx';
import { useRecording } from './useRecording.ts';

type LevelPageProps = Omit<LevelScreenProps, 'level'> & { level: LevelSummary };

/** Opens a Level once its Recording has arrived. */
export function LevelPage(props: LevelPageProps) {
  return (
    <LoadBoundary>
      <LoadedLevel {...props} />
    </LoadBoundary>
  );
}

function LoadedLevel({ level, ...rest }: LevelPageProps) {
  const recording = useRecording(level.id);
  if (!recording) return <p className="notice">Loading…</p>;
  return <LevelScreen level={recording} {...rest} />;
}
