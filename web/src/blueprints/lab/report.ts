import type { LogLine } from '../../catalog/incidentRecording.ts';

export interface TargetResult {
  id: string;
  isMet: boolean;
  /** What the design managed, in the target's own unit. */
  actual: number;
}

/** A part of the design that let the rush down. */
export interface WeakSpot {
  id: string;
  /** When it first showed, in seconds after the start. */
  at: number;
}

/** What every lab measures for one slice of time. Each lab adds its own. */
export interface Sample {
  /** Seconds after the start, at the end of the slice. */
  at: number;
  requests: number;
  /** Requests that failed, or were too slow to feel right. */
  poorRequests: number;
  /** 95 of 100 requests took this many seconds or less. A failed one counts as all its waiting. */
  answeredWithin: number;
}

export interface Table {
  name: string;
  about: string;
  columns: string[];
  rows: (string | number | null)[][];
}

/** Everything the page shows about one rush. Small and plain, so a Worker can send it. */
export interface Report<S extends Sample = Sample> {
  targets: TargetResult[];
  /** Earliest first. */
  weakSpots: WeakSpot[];
  samples: S[];
  /** 95 of 100 requests took this many seconds or less. */
  answeredWithin: number;
  logs: LogLine[];
  tables: Table[];
}
