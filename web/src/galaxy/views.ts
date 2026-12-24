import { layoutOf } from './signals.ts';
import { distanceToFit, type FreeArea, type Pose } from './camera.ts';
import type { ChartedConstellation } from './chart.ts';
import { findChartedGalaxy } from './galaxies.ts';

/** What the camera is looking at. */
export type MapView =
  | { kind: 'universe' }
  | { kind: 'galaxy'; galaxyId: string }
  | { kind: 'constellation'; galaxyId: string; constellationId: string }
  | { kind: 'star'; levelId: string };

const universe = { target: [0, 0, -9], radius: 23.5 } as const;

/** Before the first flight in: the universe from farther out and higher up. */
export function poseFromAfar(area: FreeArea): Pose {
  const pose = universePose(area);
  return { ...pose, pitch: pose.pitch + 0.45, yaw: -0.9, distance: pose.distance * 2.6 };
}

/** Turns a view into a camera position that frames it in the free area. */
export function poseFor(
  view: MapView,
  chart: readonly ChartedConstellation<{ id: string }>[],
  area: FreeArea,
): Pose {
  switch (view.kind) {
    case 'universe':
      return universePose(area);
    case 'galaxy': {
      const galaxy = findChartedGalaxy(view.galaxyId);
      if (!galaxy) return universePose(area);
      const pitch = 0.88;
      return {
        target: galaxy.center,
        yaw: 0,
        pitch,
        distance: distanceToFit(galaxy.radius, pitch, area),
      };
    }
    case 'constellation': {
      const charted = chart.find(
        (each) =>
          each.galaxy.id === view.galaxyId && each.constellation.id === view.constellationId,
      );
      if (!charted) return universePose(area);
      const pitch = 0.8;
      return {
        target: charted.center,
        yaw: charted.constellation.angle,
        pitch,
        distance: distanceToFit(charted.reach + 1.6, pitch, area),
      };
    }
    case 'star': {
      for (const { constellation, stars } of chart) {
        const star = stars.find(({ level }) => level.id === view.levelId);
        if (star) {
          return { target: star.position, yaw: constellation.angle, pitch: 0.5, distance: 0.45 };
        }
      }
      return universePose(area);
    }
  }
}

function universePose(area: FreeArea): Pose {
  // A tall, narrow screen looks down more steeply, so the galaxies spread over its height.
  const pitch = layoutOf(area) === 'tall' ? 1.0 : 0.5;
  return {
    target: universe.target,
    yaw: 0,
    pitch,
    distance: distanceToFit(universe.radius, pitch, area),
  };
}
