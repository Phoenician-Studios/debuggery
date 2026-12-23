import { useEffect, useState } from 'react';
import { loadedRecording, loadRecording } from '../levels/loadRecording.ts';
import type { Recording } from '../levels/recording.ts';

/**
 * The Level's Recording, or undefined while it downloads. A failed download is thrown while
 * drawing, so the nearest LoadBoundary can offer a reload.
 */
export function useRecording(levelId: string): Recording | undefined {
  const [recording, setRecording] = useState(() => loadedRecording(levelId));
  const [failure, setFailure] = useState<Error>();
  if (failure) throw failure;

  useEffect(() => {
    let isCurrent = true;
    loadRecording(levelId).then(
      (loaded) => isCurrent && setRecording(loaded),
      (reason: unknown) =>
        isCurrent && setFailure(new Error('The Level did not load', { cause: reason })),
    );
    return () => {
      isCurrent = false;
    };
  }, [levelId]);

  return recording?.id === levelId ? recording : undefined;
}
