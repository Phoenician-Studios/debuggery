import type { BestScores } from '../bug-hunt/progress.ts';
import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';
import { progressIn } from './access.ts';
import type { ChartedConstellation } from './chart.ts';
import { galaxies } from './galaxies.ts';
import { parseColor } from './sky/particles.ts';
import type { SkyLights } from './sky/skyRenderer.ts';

/** Harder stars are bigger, so they stand out without their colour too. */
const magnitudes: Record<Difficulty, number> = { easy: 0.85, medium: 1.05, hard: 1.35 };

const locked = 0.75;
const open = 0.9;
const finished = 1.25;

/** Turns progress into light: locked galaxies are dim, and open ones brighten star by star. */
export function lightsFor(
  chart: readonly ChartedConstellation<{ id: string; difficulty: Difficulty }>[],
  openGalaxyIds: readonly string[],
  bestScores: BestScores,
): SkyLights {
  const energy = Object.fromEntries(
    galaxies.map(({ id }) => {
      if (!openGalaxyIds.includes(id)) return [id, locked];
      const { lit, total } = progressIn(id, chart, bestScores);
      return [id, open + (finished - open) * (total > 0 ? lit / total : 0)];
    }),
  );
  const beacons = chart
    .filter(({ galaxy }) => openGalaxyIds.includes(galaxy.id))
    .flatMap(({ galaxy, stars }) =>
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
