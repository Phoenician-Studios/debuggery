import { useEffect, useState } from 'react';

/** The whole evening takes about 20 seconds to watch. */
const millisecondsPerSample = 55;

export interface Replay {
  now: number;
  isPlaying: boolean;
  /** Jumps to a moment and stays there. */
  show: (sample: number) => void;
  /** Plays on from here, or from the start when it's at the end. */
  toggle: () => void;
}

interface Evening {
  /** Tells evenings apart. Another one opens at its own start. */
  id: number | undefined;
  sampleCount: number;
  start: number;
}

/** Steps through the samples of an evening, by hand or by itself. */
export function useReplay({ id, sampleCount, start }: Evening): Replay {
  const last = Math.max(0, sampleCount - 1);
  const [moved, setMoved] = useState({ id, now: start, wantsToPlay: false });
  const { now, wantsToPlay } = moved.id === id ? moved : { now: start, wantsToPlay: false };
  const isPlaying = wantsToPlay && now < last;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(
      () => setMoved((from) => ({ ...from, now: Math.min(last, from.now + 1) })),
      millisecondsPerSample,
    );
    return () => clearInterval(timer);
  }, [isPlaying, last]);

  return {
    now,
    isPlaying,
    show: (sample) => setMoved({ id, now: sample, wantsToPlay: false }),
    toggle: () =>
      setMoved({ id, now: !isPlaying && now >= last ? 0 : now, wantsToPlay: !isPlaying }),
  };
}
