import {
  clampPitch,
  lensFor,
  poseAlongFlight,
  type FreeArea,
  type Lens,
  type Pose,
} from './camera.ts';
import { FramePacer } from './framePacer.ts';
import type { Sky } from './sky/particles.ts';
import { createSkyRenderer, type SkyLights, type SkyRenderer } from './sky/skyRenderer.ts';

interface SceneOptions {
  canvas: HTMLCanvasElement;
  sky: Sky;
  /** With motion off, flights become cuts and nothing twinkles. */
  hasMotion: boolean;
  /** Called after each frame, so elements can be placed over the canvas. */
  onFrame: (lens: Lens, isFlying: boolean) => void;
}

/** Works out a pose for whatever room the canvas has, so a resize can frame it again. */
export type Framing = (area: FreeArea) => Pose;

interface Flight {
  from: Pose;
  to: Pose;
  /** The time of its first frame, once there has been one. */
  startedAt: number | null;
  milliseconds: number;
  onArrive: () => void;
}

const maxPixelRatio = 1.75;
/** The camera is moving, so a longer exposure reads as speed. Measured in 60ths of a second. */
const flightShutter = 1.6;
const idleFrameGap = 1000 / 30;
const zoomRange = { min: 5, max: 140 };
/** How far the camera leans towards the pointer, in radians, and how quickly it follows. */
const leanReach = 0.07;
const leanPace = 0.07;

/** Owns the camera and the drawing loop. It knows nothing about Levels or React. */
export class GalaxyScene {
  readonly #canvas: HTMLCanvasElement;
  readonly #hasMotion: boolean;
  readonly #sky: Sky;
  readonly #onFrame: SceneOptions['onFrame'];
  #renderer: SkyRenderer | null;
  #area: FreeArea = { left: 0, top: 0, width: 1, height: 1 };
  #size = { width: 1, height: 1 };
  #framing: Framing | null = null;
  #pose: Pose | null = null;
  #flight: Flight | null = null;
  #frameRequest = 0;
  #lastDrawnAt = -Infinity;
  #lastLens: Lens | null = null;
  #lean = { yaw: 0, pitch: 0 };
  #leanTarget = { yaw: 0, pitch: 0 };
  #lights: SkyLights = { energy: {}, beacons: [] };
  #ignition: { id: string; startsAt: number | null; delay: number } | null = null;
  readonly #pacer = new FramePacer();

  constructor({ canvas, sky, hasMotion, onFrame }: SceneOptions) {
    this.#canvas = canvas;
    this.#sky = sky;
    this.#hasMotion = hasMotion;
    this.#onFrame = onFrame;
    this.#renderer = createSkyRenderer(canvas, sky);
    canvas.addEventListener('webglcontextlost', this.#loseContext);
    canvas.addEventListener('webglcontextrestored', this.#restoreContext);
  }

  destroy() {
    cancelAnimationFrame(this.#frameRequest);
    this.#canvas.removeEventListener('webglcontextlost', this.#loseContext);
    this.#canvas.removeEventListener('webglcontextrestored', this.#restoreContext);
  }

  resize(size: { width: number; height: number }, area: FreeArea) {
    this.#size = size;
    this.#area = area;
    this.#fitCanvas();
    const pose = this.#framing?.(area);
    if (pose && this.#flight) this.#flight = { ...this.#flight, to: pose };
    else if (pose) this.#pose = pose;
    this.#requestFrame();
  }

  /** False when this browser can't draw the sky, which leaves only the links over it. */
  get canDraw() {
    return this.#renderer !== null;
  }

  /** The share of full resolution the sky is drawn at. It drops on a slow device. */
  get resolution() {
    return this.#pacer.resolution;
  }

  /** Sets how bright each galaxy and star is. */
  setLights(lights: SkyLights) {
    this.#lights = lights;
    this.#requestFrame();
  }

  /** Lights a star with a burst, once the camera has had time to pull back from it. */
  ignite(id: string, delaySeconds: number) {
    if (this.#hasMotion) this.#ignition = { id, startsAt: null, delay: delaySeconds };
  }

  /** Cuts straight to a view. */
  jumpTo(framing: Framing) {
    this.#framing = framing;
    this.#moveTo(framing(this.#area));
  }

  #moveTo(pose: Pose) {
    this.#flight = null;
    this.#pose = pose;
    this.#requestFrame();
  }

  /** Flies from wherever the camera is. A new flight replaces one already under way. */
  flyTo(framing: Framing, milliseconds: number, onArrive: () => void = () => undefined) {
    if (!this.#hasMotion || !this.#pose) {
      this.jumpTo(framing);
      onArrive();
      return;
    }
    this.#framing = framing;
    this.#flight = {
      from: this.#pose,
      to: framing(this.#area),
      startedAt: null,
      milliseconds,
      onArrive,
    };
    this.#requestFrame();
  }

  /** Turns the camera around what it's looking at, in radians. Ignored in flight. */
  orbit(yawBy: number, pitchBy: number) {
    if (this.#flight || !this.#pose) return;
    this.#moveTo({
      ...this.#pose,
      yaw: this.#pose.yaw + yawBy,
      pitch: clampPitch(this.#pose.pitch + pitchBy),
    });
  }

  /** Leans towards a spot on the map, given as -0.5 to 0.5 from its middle. */
  lean(x: number, y: number) {
    if (this.#hasMotion) this.#leanTarget = { yaw: -x * leanReach, pitch: y * leanReach };
  }

  /** Moves closer (below 1) or farther (above 1). Ignored in flight. */
  zoom(factor: number) {
    if (this.#flight || !this.#pose) return;
    const distance = this.#pose.distance * factor;
    this.#moveTo({
      ...this.#pose,
      distance: Math.min(zoomRange.max, Math.max(zoomRange.min, distance)),
    });
  }

  #pixelRatio() {
    return Math.min(window.devicePixelRatio || 1, maxPixelRatio) * this.#pacer.resolution;
  }

  #fitCanvas() {
    const ratio = this.#pixelRatio();
    this.#canvas.width = Math.round(this.#size.width * ratio);
    this.#canvas.height = Math.round(this.#size.height * ratio);
  }

  #requestFrame() {
    cancelAnimationFrame(this.#frameRequest);
    this.#frameRequest = requestAnimationFrame(this.#drawFrame);
  }

  #drawFrame = (now: number) => {
    const isIdle = !this.#flight;
    // Twinkling looks the same at half the frame rate and leaves the battery alone.
    if (this.#hasMotion && isIdle && now - this.#lastDrawnAt < idleFrameGap - 2) {
      this.#requestFrame();
      return;
    }
    const sinceLast = now - this.#lastDrawnAt;
    this.#lastDrawnAt = now;
    if (this.#flight && this.#pacer.isTooSlow(sinceLast)) this.#fitCanvas();

    const arrived = this.#advanceFlight(now);
    if (this.#pose) {
      const lens = lensFor(this.#leaningPose(this.#pose), this.#area);
      this.#renderer?.draw({
        lens,
        lastLens: this.#lastLens ?? lens,
        ...this.#size,
        pixelRatio: this.#pixelRatio(),
        // Without motion the sky holds still, so it has to be the same sky every time.
        seconds: this.#hasMotion ? now / 1000 : 0,
        twinkles: this.#hasMotion,
        // Slow frames cover more ground, so shorten the exposure to keep streaks the same length.
        shutter: this.#flight ? (flightShutter * (1000 / 60)) / Math.max(sinceLast, 1) : 0,
        lights: this.#lights,
        ignition: this.#ignitionAt(now),
      });
      this.#lastLens = lens;
      this.#onFrame(lens, this.#flight !== null);
    }
    if (this.#hasMotion) this.#requestFrame();
    arrived?.();
  };

  #leaningPose(pose: Pose): Pose {
    this.#lean = {
      yaw: this.#lean.yaw + (this.#leanTarget.yaw - this.#lean.yaw) * leanPace,
      pitch: this.#lean.pitch + (this.#leanTarget.pitch - this.#lean.pitch) * leanPace,
    };
    return {
      ...pose,
      yaw: pose.yaw + this.#lean.yaw,
      pitch: clampPitch(pose.pitch + this.#lean.pitch),
    };
  }

  #ignitionAt(now: number) {
    const ignition = this.#ignition;
    if (!ignition) return null;
    ignition.startsAt ??= now + ignition.delay * 1000;
    return { id: ignition.id, seconds: (now - ignition.startsAt) / 1000 };
  }

  /** Moves the camera along its flight. Returns the arrival callback on the last step. */
  #advanceFlight(now: number): (() => void) | null {
    const flight = this.#flight;
    if (!flight) return null;
    flight.startedAt ??= now;
    const progress = Math.min(1, (now - flight.startedAt) / flight.milliseconds);
    this.#pose = poseAlongFlight(flight.from, flight.to, progress);
    if (progress < 1) return null;
    this.#flight = null;
    return flight.onArrive;
  }

  #loseContext = (event: Event) => {
    // Without this the browser never offers the context back.
    event.preventDefault();
    this.#renderer = null;
  };

  #restoreContext = () => {
    this.#renderer = createSkyRenderer(this.#canvas, this.#sky);
    this.#requestFrame();
  };
}
