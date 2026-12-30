import type { Difficulty } from '../difficulty/difficulty.ts';
import type { ChartedConstellation } from './chart.ts';
import { galaxies } from './galaxies.ts';
import { lightsFor } from './lights.ts';
import { RestPacer } from './restPacer.ts';
import { GalaxyScene } from './scene.ts';
import { buildSky } from './sky/particles.ts';
import { poseFor, poseFromAfar, type MapView } from './views.ts';

type Chart = readonly ChartedConstellation<{ id: string; difficulty: Difficulty }>[];

export interface Landing {
  /** The time between frames, in milliseconds. */
  frames: readonly number[];
  /** The share of full resolution the map settled on. */
  resolution: number;
  /** False when the browser couldn't draw the map, so the frames were empty. */
  wasDrawn: boolean;
}

interface TestFlight {
  canvas: HTMLCanvasElement;
  size: { width: number; height: number };
  /** 1 for the wide layout's sky and 0.5 for a phone's, as on the map itself. */
  detail: number;
  chart: Chart;
  onLanding: (landing: Landing) => void;
}

const flightMilliseconds = 1800;

/**
 * Flies the views a player sees most and times every frame. Returns a function that calls the
 * flight off.
 */
export function startTestFlight({ canvas, size, detail, chart, onLanding }: TestFlight) {
  const frames: number[] = [];
  let lastFrameAt: number | null = null;
  const scene = new GalaxyScene({
    canvas,
    sky: buildSky(galaxies, detail),
    hasMotion: true,
    restPacer: new RestPacer(),
    onFrame: () => {
      const now = performance.now();
      if (lastFrameAt !== null) frames.push(now - lastFrameAt);
      lastFrameAt = now;
    },
  });
  scene.resize(size, { left: 0, top: 0, ...size });
  scene.setLights(lightsFor(chart, {}));
  scene.jumpTo(poseFromAfar);

  const fly = ([view, ...rest]: readonly MapView[]) => {
    if (!view) {
      scene.destroy();
      onLanding({ frames, resolution: scene.resolution, wasDrawn: scene.canDraw });
      return;
    }
    scene.flyTo(
      (area) => poseFor(view, chart, area),
      flightMilliseconds,
      () => fly(rest),
    );
  };
  fly(routeThrough(chart));
  return () => scene.destroy();
}

/** From far away into the first galaxy, down to a star, and back out. */
export function routeThrough(chart: Chart): MapView[] {
  const [first] = chart;
  const star = first?.stars[0];
  if (!first || !star) return [{ kind: 'universe' }];
  const galaxyId = first.galaxy.id;
  return [
    { kind: 'universe' },
    { kind: 'galaxy', galaxyId },
    { kind: 'constellation', galaxyId, constellationId: first.constellation.id },
    { kind: 'star', levelId: star.level.id },
    { kind: 'galaxy', galaxyId },
  ];
}
