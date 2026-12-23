import type { BestScores } from '../bug-hunt/progress.ts';
import { progressIn } from './access.ts';
import type { ChartedConstellation } from './chart.ts';
import { galaxies } from './galaxies.ts';
import { parseColor } from './sky/particles.ts';
import type { SkyLights } from './sky/skyRenderer.ts';

const locked = 0.55;
const open = 0.9;
const finished = 1.25;

/** Turns progress into light: locked galaxies are dim, and open ones brighten star by star. */
export function lightsFor(
  chart: readonly ChartedConstellation<{ id: string }>[],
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
    .flatMap(({ galaxy, constellation, stars }) =>
      stars.map(({ level, position }) => ({
        id: level.id,
        galaxyId: galaxy.id,
        position,
        color: parseColor(constellation.color),
        isLit: bestScores[level.id] !== undefined,
      })),
    );
  return { energy, beacons };
}
