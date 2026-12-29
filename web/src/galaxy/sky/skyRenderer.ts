import type { Lens } from '../camera.ts';
import { createBeaconPass, type Beacon } from './beaconPass.ts';
import { createBloomPass } from './bloomPass.ts';
import { createDiscPass } from './discPass.ts';
import { SkyUnavailableError } from './gl.ts';
import { createNebulaPass } from './nebulaPass.ts';
import { orientationAt } from './orientation.ts';
import { createParticlePass, type Placement } from './particlePass.ts';
import { parseColor, type Sky } from './particles.ts';

/** The page's --space color, so the sky has no visible edge. */
const spaceColor = parseColor('#0b0d17');

/** Everything about the sky that depends on how far the player has gotten. */
export interface SkyLights {
  /** How brightly each galaxy burns, by id. 1 is a galaxy that's open but not started. */
  energy: Readonly<Record<string, number>>;
  beacons: readonly Beacon[];
}

export interface SkyFrame {
  lens: Lens;
  /** The lens one frame ago, for motion blur. */
  lastLens: Lens;
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  pixelRatio: number;
  seconds: number;
  twinkles: boolean;
  shutter: number;
  lights: SkyLights;
  ignition: { id: string; seconds: number } | null;
}

export interface SkyRenderer {
  draw: (frame: SkyFrame) => void;
}

/**
 * Draws the sky with WebGL 2, or returns null when the browser can't. The map still works
 * without it: the stars you can visit are ordinary elements on top of this canvas.
 */
export function createSkyRenderer(canvas: HTMLCanvasElement, sky: Sky): SkyRenderer | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  try {
    return buildRenderer(gl, sky);
  } catch (error) {
    if (!(error instanceof SkyUnavailableError)) throw error;
    // A lost context also fails to build; that one isn't a bug worth reporting.
    if (!gl.isContextLost()) console.error('The sky could not be drawn:', error.message);
    return null;
  }
}

function buildRenderer(gl: WebGL2RenderingContext, sky: Sky): SkyRenderer {
  const nebula = createNebulaPass(gl);
  const discs = createDiscPass(
    gl,
    sky.galaxies.map(({ galaxy }) => galaxy),
  );
  const particles = createParticlePass(gl);
  const beacons = createBeaconPass(gl);
  const bloom = createBloomPass(gl, spaceColor);
  const farStars = particles.createLayer(sky.farStars);
  const galaxies = sky.galaxies.map(({ galaxy, stars, haze }) => ({
    galaxy,
    stars: particles.createLayer(stars),
    haze: particles.createLayer(haze),
  }));
  /** A galaxy surges for a moment when one of its stars is lit. */
  const surge = ({ ignition, lights }: SkyFrame, galaxyId: string) => {
    if (!ignition || ignition.seconds < 0) return 0;
    const isHere = lights.beacons.some(
      (beacon) => beacon.id === ignition.id && beacon.galaxyId === galaxyId,
    );
    return isHere ? 0.45 * Math.exp(-ignition.seconds * 1.4) : 0;
  };
  const still: Placement = {
    center: [0, 0, 0],
    orientation: orientationAt({ tilt: [0, 0] }, 0),
    energy: 1,
  };

  return {
    draw(frame) {
      bloom.begin(gl.canvas.width, gl.canvas.height);
      nebula.draw(frame);
      gl.enable(gl.BLEND);
      particles.begin(frame);
      particles.draw(farStars, still);

      // Farthest first, so a near galaxy's dust can cover the ones behind it.
      const depth = ({ galaxy }: (typeof galaxies)[number]) =>
        galaxy.center.reduce(
          (sum, value, axis) => sum + value * (frame.lens.forward[axis] ?? 0),
          0,
        );
      for (const { galaxy, stars, haze } of galaxies.toSorted((a, b) => depth(b) - depth(a))) {
        const placement: Placement = {
          center: galaxy.center,
          orientation: orientationAt(galaxy, frame.seconds),
          energy: (frame.lights.energy[galaxy.id] ?? 1) + surge(frame, galaxy.id),
        };
        particles.begin(frame);
        particles.draw(stars, placement);
        discs.draw(frame, galaxy, placement.orientation, placement.energy);
        particles.begin(frame);
        particles.draw(haze, placement);
      }
      beacons.draw(frame, frame.lights.beacons, frame.ignition);
      bloom.end();
    },
  };
}
