import type { BestScores } from '../best-scores/bestScores.ts';
import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';
import { progressIn } from './galaxyProgress.ts';
import type { ChartedConstellation } from './chart.ts';
import { galaxies } from './galaxies.ts';
import { parseColor } from './sky/particles.ts';
import type { SkyLights } from './sky/skyRenderer.ts';

/** Harder stars are bigger, so they stand out without their colour too. */
const magnitudes: Record<Difficulty, number> = { easy: 0.85, medium: 1.05, hard: 1.35 };

const unbuilt = 0.75;
const unlit = 0.9;
const finished = 1.25;

/** Turns progress into light: a galaxy brightens star by star, and one without Levels is dim. */
export function lightsFor(
  chart: readonly ChartedConstellation<{ id: string; difficulty: Difficulty }>[],
  bestScores: BestScores,
): SkyLights {
  const energy = Object.fromEntries(
    galaxies.map(({ id, kind }) => {
      if (kind === 'uncharted') return [id, unbuilt];
      const { lit, total } = progressIn(id, chart, bestScores);
      return [id, unlit + (finished - unlit) * (total > 0 ? lit / total : 0)];
    }),
  );
  const beacons = chart.flatMap(({ galaxy, stars }) =>
    stars.map(({ level, position }) => ({
      id: level.id,
      galaxyId: galaxy.id,
      position,
      color: parseColor(difficultyColors[level.difficulty]),
      magnitude: magnitudes[level.difficulty],
      isLit: bestScores[level.id] !== undefined,
    })),
  );
  return { energy, beacons };
}
