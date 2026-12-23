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

/** Steps through the samples of an evening, by hand or by itself. */
export function useReplay(sampleCount: number, start: number): Replay {
  const last = sampleCount - 1;
  const [now, setNow] = useState(start);
  const [wantsToPlay, setWantsToPlay] = useState(false);
  const isPlaying = wantsToPlay && now < last;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => setNow((at) => Math.min(last, at + 1)), millisecondsPerSample);
    return () => clearInterval(timer);
  }, [isPlaying, last]);

  return {
    now,
    isPlaying,
    show: (sample) => {
      setWantsToPlay(false);
      setNow(sample);
    },
    toggle: () => {
      if (!isPlaying && now >= last) setNow(0);
      setWantsToPlay(!isPlaying);
    },
  };
}
