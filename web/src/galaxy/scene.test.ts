// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Lens, Pose } from './camera.ts';
import { RestPacer } from './restPacer.ts';
import { GalaxyScene } from './scene.ts';
import type { SkyFrame } from './sky/skyRenderer.ts';

const draw = vi.hoisted(() => vi.fn<(frame: SkyFrame) => void>());
vi.mock('./sky/skyRenderer.ts', () => ({ createSkyRenderer: () => ({ draw }) }));

const nearby: Pose = { target: [0, 0, 0], yaw: 0, pitch: 0.5, distance: 10 };
const elsewhere: Pose = { target: [50, 0, 0], yaw: 0, pitch: 0.5, distance: 10 };
const area = { left: 0, top: 0, width: 800, height: 600 };

function openScene(hasMotion: boolean, restPacer = new RestPacer()) {
  const onFrame = vi.fn<(lens: Lens) => void>();
  const scene = new GalaxyScene({
    canvas: document.createElement('canvas'),
    sky: { farStars: new Float32Array(), galaxies: [] },
    hasMotion,
    restPacer,
    onFrame,
  });
  scene.resize({ width: 800, height: 600 }, area);
  scene.jumpTo(() => nearby);
  return { scene, eyeX: () => onFrame.mock.lastCall?.[0].eye[0] };
}

/** Time that passed while the page couldn't draw. Fake timers can't skip frames by themselves. */
let slowClock = 0;

beforeEach(() => {
  vi.useFakeTimers();
  slowClock = 0;
  const request = window.requestAnimationFrame.bind(window);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((draw) =>
    request((now) => draw(now + slowClock)),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('GalaxyScene', () => {
  it('flies there over time and says when it arrives', () => {
    const { scene, eyeX } = openScene(true);
    const onArrive = vi.fn();
    vi.advanceTimersByTime(50);
    scene.flyTo(() => elsewhere, 1000, onArrive);
    vi.advanceTimersByTime(500);
    expect(eyeX()).toBeGreaterThan(5);
    expect(eyeX()).toBeLessThan(45);
    expect(onArrive).not.toHaveBeenCalled();
    vi.advanceTimersByTime(600);
    expect(eyeX()).toBeCloseTo(50);
    expect(onArrive).toHaveBeenCalledOnce();
    scene.destroy();
  });

  it('times a flight from its first frame, however late that frame comes', () => {
    const { scene, eyeX } = openScene(true);
    vi.advanceTimersByTime(50);
    // Frames are stamped by their own clock, which needn't agree with performance.now().
    const now = vi.spyOn(performance, 'now').mockReturnValue(1_000_000);
    scene.flyTo(() => elsewhere, 1000);
    now.mockRestore();
    vi.advanceTimersByTime(1100);
    expect(eyeX()).toBeCloseTo(50);
    scene.destroy();
  });

  it('cuts straight there with motion off', () => {
    const { scene, eyeX } = openScene(false);
    const onArrive = vi.fn();
    scene.flyTo(() => elsewhere, 1000, onArrive);
    vi.advanceTimersByTime(20);
    expect(eyeX()).toBeCloseTo(50);
    expect(onArrive).toHaveBeenCalledOnce();
  });

  it('drops the first destination when a second flight starts', () => {
    const { scene, eyeX } = openScene(true);
    const [first, second] = [vi.fn(), vi.fn()];
    scene.flyTo(() => elsewhere, 1000, first);
    vi.advanceTimersByTime(300);
    scene.flyTo(() => nearby, 1000, second);
    vi.advanceTimersByTime(1100);
    expect(eyeX()).toBeCloseTo(0);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    scene.destroy();
  });

  it('frames the view again when the canvas changes size', () => {
    const { scene, eyeX } = openScene(false);
    scene.jumpTo(({ width }) => ({ ...nearby, target: [width, 0, 0] }));
    scene.resize({ width: 400, height: 600 }, { ...area, width: 400 });
    vi.advanceTimersByTime(20);
    expect(eyeX()).toBeCloseTo(400);
  });

  it('stops drawing once destroyed', () => {
    const { scene } = openScene(true);
    scene.destroy();
    vi.advanceTimersByTime(200);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('smears the stars in flight only', () => {
    const { scene } = openScene(true);
    vi.advanceTimersByTime(100);
    expect(draw.mock.lastCall?.[0].shutter).toBe(0);
    scene.flyTo(() => elsewhere, 1000);
    vi.advanceTimersByTime(100);
    expect(draw.mock.lastCall?.[0].shutter).toBeGreaterThan(0);
    scene.destroy();
  });

  it('sets off a newly lit star once the camera has pulled back', () => {
    const { scene } = openScene(true);
    scene.ignite('some-level', 1);
    vi.advanceTimersByTime(500);
    expect(draw.mock.lastCall?.[0].ignition?.seconds).toBeLessThan(0);
    vi.advanceTimersByTime(1000);
    expect(draw.mock.lastCall?.[0].ignition?.id).toBe('some-level');
    expect(draw.mock.lastCall?.[0].ignition?.seconds).toBeGreaterThan(0);
    scene.destroy();
  });

  it('holds the sky still with motion off', () => {
    const { scene } = openScene(false);
    scene.ignite('some-level', 0);
    vi.advanceTimersByTime(100);
    expect(draw.mock.lastCall?.[0]).toMatchObject({
      seconds: 0,
      twinkles: false,
      shutter: 0,
      ignition: null,
    });
  });

  it('leans toward the pointer, but not with motion off', () => {
    for (const hasMotion of [true, false]) {
      const { scene, eyeX } = openScene(hasMotion);
      vi.advanceTimersByTime(100);
      const before = eyeX() ?? NaN;
      scene.lean(0.5, 0);
      scene.setLights({ energy: {}, beacons: [] });
      vi.advanceTimersByTime(1000);
      expect(Math.abs((eyeX() ?? NaN) - before) > 0.01).toBe(hasMotion);
      scene.destroy();
    }
  });

  describe('on a device that can’t keep up', () => {
    /** Draws at rest until the sky has gone still. */
    function openStillScene() {
      const restPacer = new RestPacer();
      const opened = openScene(true, restPacer);
      drawSlowly(300);
      expect(restPacer.isStill).toBe(true);
      draw.mockClear();
      return { ...opened, restPacer };
    }

    /** Each picture arrives this long after the one before. */
    function drawSlowly(milliseconds: number, frames = 10) {
      for (let frame = 0; frame < frames; frame += 1) {
        // The page was busy for that long, so no other frame came in between.
        slowClock += milliseconds;
        vi.advanceTimersToNextFrame();
      }
    }

    it('stops drawing at rest', () => {
      const { scene } = openStillScene();
      vi.advanceTimersByTime(5000);
      expect(draw).not.toHaveBeenCalled();
      scene.destroy();
    });

    it('draws once for what the player changes, and doesn’t lean', () => {
      const { scene, eyeX } = openStillScene();
      const before = eyeX();
      scene.lean(0.5, 0);
      scene.setLights({ energy: {}, beacons: [] });
      vi.advanceTimersByTime(1000);
      expect(draw).toHaveBeenCalledOnce();
      expect(eyeX()).toBe(before);
      scene.orbit(1, 0);
      vi.advanceTimersByTime(1000);
      expect(draw).toHaveBeenCalledTimes(2);
      expect(eyeX()).not.toBe(before);
      scene.destroy();
    });

    it('still flies, and rests again after it', () => {
      const { scene, eyeX } = openStillScene();
      const onArrive = vi.fn();
      scene.flyTo(() => elsewhere, 1000, onArrive);
      vi.advanceTimersByTime(500);
      expect(draw.mock.calls.length).toBeGreaterThan(5);
      vi.advanceTimersByTime(700);
      expect(eyeX()).toBeCloseTo(50);
      expect(onArrive).toHaveBeenCalledOnce();
      expect(draw.mock.lastCall?.[0].shutter).toBe(0);
      draw.mockClear();
      vi.advanceTimersByTime(5000);
      expect(draw).not.toHaveBeenCalled();
      scene.destroy();
    });

    it('turns the sky on from where it stopped', () => {
      const { scene } = openScene(true, new RestPacer());
      drawSlowly(300);
      const stoppedAt = draw.mock.lastCall?.[0].seconds ?? NaN;
      expect(stoppedAt).toBeGreaterThan(0);
      vi.advanceTimersByTime(60_000);
      scene.flyTo(() => elsewhere, 1000);
      vi.advanceTimersByTime(500);
      const seconds = draw.mock.lastCall?.[0].seconds ?? NaN;
      expect(seconds).toBeGreaterThan(stoppedAt);
      expect(seconds).toBeLessThan(stoppedAt + 1.5);
      scene.destroy();
    });

    it('lights a new star without the burst', () => {
      const { scene, restPacer } = openStillScene();
      scene.destroy();
      const next = openScene(true, restPacer).scene;
      next.ignite('some-level', 0);
      vi.advanceTimersByTime(1000);
      expect(draw).toHaveBeenCalledOnce();
      expect(draw.mock.lastCall?.[0].ignition).toBeNull();
      next.destroy();
    });
  });

  it('keeps moving after the tab was hidden', () => {
    const restPacer = new RestPacer();
    const { scene } = openScene(true, restPacer);
    const visibility = vi.spyOn(document, 'visibilityState', 'get');
    for (let visit = 0; visit < 10; visit += 1) {
      visibility.mockReturnValue('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
      slowClock += 60_000;
      visibility.mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
      vi.advanceTimersToNextFrame();
    }
    expect(restPacer.isStill).toBe(false);
    visibility.mockRestore();
    scene.destroy();
  });
});
