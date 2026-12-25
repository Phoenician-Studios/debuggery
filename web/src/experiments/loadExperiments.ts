import type { ComponentType } from 'react';
import { experiments } from './experiments.ts';

/** Experiments that are ready to draw, by name. */
export type LoadedExperiments = Readonly<Record<string, ComponentType>>;

/** Downloads some experiments before their lesson is drawn, so that nothing moves when they arrive. */
export async function loadExperiments(names: readonly string[]): Promise<LoadedExperiments> {
  return Object.fromEntries(
    await Promise.all(
      names.map(async (name) => {
        const load = experiments[name];
        if (!load) throw new Error(`There’s no experiment called ${name}`);
        return [name, await load()] as const;
      }),
    ),
  );
}
