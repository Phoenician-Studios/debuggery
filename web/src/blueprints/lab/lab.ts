import type { ComponentType, ReactNode } from 'react';
import type { BlueprintSummary } from '../../catalog/blueprints.ts';
import type { Point } from './LineChart.tsx';
import type { Report } from './report.ts';
import type { SessionFormat } from './savedSession.ts';
import type { StartRun } from './startRun.ts';

/** A target about what must never happen. */
export interface PromiseWording {
  id: string;
  goal: string;
  actual: (value: number) => string;
}

/** A target with a number to reach, or to stay under. */
export interface NumberWording {
  id: string;
  name: string;
  goal: string;
  actual: (value: number) => string;
  /** Makes sense without its name, for the list of runs. */
  short: (value: number) => string;
}

export interface WeakSpotWording {
  id: string;
  /** Short, for picking a guess. */
  name: string;
  /** What engineers call it, with its article, such as "a double booking". Only shown after a run. */
  term?: string;
  /** What went wrong, without saying how to fix it. */
  finding: string;
  lesson: { id: string; name: string };
}

/** One line in the charts. */
export interface Measurement<Sample> {
  id: string;
  name: string;
  title: string;
  value: (sample: Sample) => number;
  /** The share of it that went wrong. */
  part?: { name: string; value: (sample: Sample) => number };
  goal?: Point & { about: string };
  format: (value: number) => string;
}

/** What to call the two rushes. Each reads well after "the". */
export interface RushNames {
  /** Any rush, such as "evening". */
  any: string;
  first: string;
  second: string;
}

/** The types that differ between labs. */
export interface LabTypes {
  design: object;
  estimate: object;
  report: Report;
  /** The settings of the player's own crowd. `never` in a lab without them. */
  crowd: object;
}

export type SampleOf<T extends LabTypes> = T['report']['samples'][number];

/** What a lab needs to let the player make up a crowd. */
export interface OwnCrowdSettings<Crowd> {
  /** Where the settings start. */
  first: Crowd;
  /** The settings in one line, for telling runs apart. */
  describe: (crowd: Crowd) => string;
  Form: ComponentType<{ crowd: Crowd; onChange: (crowd: Crowd) => void }>;
}

/** Everything the page needs to know about one Blueprint. */
export interface Lab<T extends LabTypes> {
  summary: BlueprintSummary;
  format: SessionFormat<T['design'], T['estimate'], T['crowd']>;
  startRun: StartRun<T['design'], T['report'], T['crowd']>;
  rushes: RushNames;
  promises: readonly PromiseWording[];
  numbers: readonly NumberWording[];
  weakSpots: readonly WeakSpotWording[];
  measurements: readonly Measurement<SampleOf<T>>[];
  /** Seconds before people give up on a response. */
  patience: number;
  /** The time on the clock, from seconds after the start. */
  clockTime: (seconds: number) => string;
  /** Every decision in one line, for telling runs apart. */
  describe: (design: T['design']) => string;
  /** Left out when the lab only has its two set rushes. */
  ownCrowd?: OwnCrowdSettings<T['crowd']>;
  /** What to read before the first run. */
  brief: { requirements: ReactNode; facts: ReactNode; calls: ReactNode; firstDesign: ReactNode };
  EstimateForm: ComponentType<{
    estimate: T['estimate'] | null;
    onEstimate: (estimate: T['estimate']) => void;
  }>;
  DesignForm: ComponentType<{
    design: T['design'];
    onChange: (change: Partial<T['design']>) => void;
  }>;
  EstimateCheck: ComponentType<{
    estimate: T['estimate'];
    design: T['design'];
    samples: readonly SampleOf<T>[];
  }>;
  SystemDiagram: ComponentType<{
    design: T['design'];
    /** How it's doing at one moment. Left out, the diagram shows only what's there. */
    sample?: SampleOf<T> | undefined;
    /** Fades the pictures, for a run whose design has changed since. */
    isOutdated?: boolean;
  }>;
  Evidence: ComponentType<{ report: T['report'] }>;
  /** Downloads when it's first drawn, once the lab is solved. */
  Walkthrough: ComponentType;
}
