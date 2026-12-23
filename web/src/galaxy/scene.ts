import {
  clampPitch,
  lensFor,
  poseAlongFlight,
  type FreeArea,
  type Lens,
  type Pose,
} from './camera.ts';
import type { SkyParticles } from './particles.ts';
import { createSkyRenderer, type SkyRenderer } from './skyRenderer.ts';

interface SceneOptions {
  canvas: HTMLCanvasElement;
  particles: SkyParticles;
  /** With motion off, flights become cuts and nothing twinkles. */
  hasMotion: boolean;
  /** Called after each frame, so elements can be placed over the canvas. */
  onFrame: (lens: Lens) => void;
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
const idleFrameGap = 1000 / 30;
const zoomRange = { min: 3, max: 140 };

/** Owns the camera and the drawing loop. It knows nothing about Levels or React. */
export class GalaxyScene {
  readonly #canvas: HTMLCanvasElement;
  readonly #hasMotion: boolean;
  readonly #particles: SkyParticles;
  readonly #onFrame: (lens: Lens) => void;
  #renderer: SkyRenderer | null;
  #area: FreeArea = { left: 0, top: 0, width: 1, height: 1 };
  #size = { width: 1, height: 1 };
  #framing: Framing | null = null;
  #pose: Pose | null = null;
  #flight: Flight | null = null;
  #frameRequest = 0;
  #lastDrawnAt = -Infinity;

  constructor({ canvas, particles, hasMotion, onFrame }: SceneOptions) {
    this.#canvas = canvas;
    this.#particles = particles;
    this.#hasMotion = hasMotion;
    this.#onFrame = onFrame;
    this.#renderer = createSkyRenderer(canvas, particles);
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
    const ratio = this.#pixelRatio();
    this.#canvas.width = Math.round(size.width * ratio);
    this.#canvas.height = Math.round(size.height * ratio);
    const pose = this.#framing?.(area);
    if (pose && this.#flight) this.#flight = { ...this.#flight, to: pose };
    else if (pose) this.#pose = pose;
    this.#requestFrame();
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
    return Math.min(window.devicePixelRatio || 1, maxPixelRatio);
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
    this.#lastDrawnAt = now;

    const arrived = this.#advanceFlight(now);
    if (this.#pose) {
      const lens = lensFor(this.#pose, this.#area);
      this.#renderer?.draw({
        lens,
        ...this.#size,
        pixelRatio: this.#pixelRatio(),
        seconds: now / 1000,
        twinkles: this.#hasMotion,
      });
      this.#onFrame(lens);
    }
    if (this.#hasMotion) this.#requestFrame();
    arrived?.();
  };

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
    this.#renderer = createSkyRenderer(this.#canvas, this.#particles);
    this.#requestFrame();
  };
}
