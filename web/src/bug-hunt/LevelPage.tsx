import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { loadedRecording, loadRecording } from '../levels/loadRecording.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { LoadingLevel } from './LoadingLevel.tsx';
import { LevelScreen, type LevelScreenProps } from './LevelScreen.tsx';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
import { useLoaded } from '../useLoaded.ts';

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
  const recording = useLoaded(
    () => loadPageFile(`level.${level.id}`, () => loadRecording(level.id)),
    loadedRecording(level.id),
  );
  if (!recording) return <LoadingLevel level={level} />;
  return <LevelScreen level={recording} {...rest} />;
}
