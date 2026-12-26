import { difficultyColors } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { LoadingReport, LoadingStatus, Skeleton, SkeletonLines } from '../Loading.tsx';
import { Workspace } from '../workspace/Workspace.tsx';

/** A Level whose Recording is on its way. The title is in the place it will keep. */
export function LoadingLevel({ level }: { level: LevelSummary }) {
  return (
    <Workspace
      className="level"
      style={{ '--star': difficultyColors[level.difficulty] }}
      brief={
        <>
          <LoadingStatus />
          <h1>{level.title}</h1>
          <Skeleton className="loading__meta">
            <SkeletonLines count={1} />
          </Skeleton>
          <LoadingReport />
        </>
      }
      // Nothing to answer with yet, but the code already leaves the room for it.
      desk={null}
    >
      <Skeleton className="loading__block loading__code">
        <SkeletonLines count={12} />
      </Skeleton>
    </Workspace>
  );
}
