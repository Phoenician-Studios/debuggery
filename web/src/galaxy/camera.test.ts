import { describe, expect, it } from 'vitest';
import {
  clampPitch,
  distanceToFit,
  lensFor,
  pitchRange,
  poseAlongFlight,
  project,
  type Pose,
} from './camera.ts';
import { add, scale } from './vec3.ts';

const area = { left: 400, top: 50, width: 1000, height: 800 };
const pose: Pose = { target: [3, 1, -2], yaw: 0.7, pitch: 0.6, distance: 20 };

describe('project', () => {
  it('puts the target in the middle of the free area', () => {
    const point = project(pose.target, lensFor(pose, area));
    expect(point.x).toBeCloseTo(900);
    expect(point.y).toBeCloseTo(450);
    expect(point.isInFront).toBe(true);
  });

  it('moves points right and up along the camera axes, and shrinks what is far away', () => {
    const lens = lensFor(pose, area);
    const target = project(pose.target, lens);
    expect(project(add(pose.target, lens.right), lens).x).toBeGreaterThan(target.x);
    expect(project(add(pose.target, lens.up), lens).y).toBeLessThan(target.y);
    expect(project(add(pose.target, scale(lens.forward, 10)), lens).scale).toBeLessThan(
      target.scale,
    );
  });

  it('knows when a point is behind the camera', () => {
    const lens = lensFor(pose, area);
    expect(project(add(lens.eye, scale(lens.forward, -1)), lens).isInFront).toBe(false);
  });
});

describe('distanceToFit', () => {
  it.each([
    ['wide', { left: 0, top: 0, width: 1200, height: 600 }],
    ['tall', { left: 0, top: 0, width: 390, height: 700 }],
  ])('keeps the edge of a disc on a %s screen', (_shape, room) => {
    const radius = 10;
    const pitch = 0.8;
    const lens = lensFor(
      { target: [0, 0, 0], yaw: 0, pitch, distance: distanceToFit(radius, pitch, room) },
      room,
    );
    expect(project([radius, 0, 0], lens).x).toBeLessThanOrEqual(room.width);
    expect(project([0, 0, -radius], lens).y).toBeGreaterThanOrEqual(0);
  });
});

describe('poseAlongFlight', () => {
  const to: Pose = { target: [30, 0, 0], yaw: 0, pitch: 1, distance: 0.5 };

  it('starts and ends exactly where it should', () => {
    expect(poseAlongFlight(pose, to, 0)).toEqual(pose);
    const end = poseAlongFlight(pose, to, 1);
    expect(end.target).toEqual(to.target);
    expect(end.yaw).toBeCloseTo(to.yaw);
    expect(end.distance).toBeCloseTo(to.distance);
  });

  it('turns the short way around', () => {
    const from = { ...pose, yaw: 0.2 };
    const yaws = [0.25, 0.5, 0.75, 1].map(
      (t) => poseAlongFlight(from, { ...to, yaw: Math.PI * 2 - 0.2 }, t).yaw,
    );
    expect(yaws.every((yaw) => Math.abs(yaw) < 0.2001)).toBe(true);
    expect(yaws.at(-1)).toBeCloseTo(-0.2);
  });

  it('pulls back in the middle of a long trip', () => {
    const near = { ...pose, distance: 5 };
    const far = { ...near, target: [60, 0, 0] as const };
    expect(poseAlongFlight(near, far, 0.5).distance).toBeGreaterThan(10);
  });
});

it('clampPitch stops the camera short of flipping over', () => {
  expect(clampPitch(-1)).toBe(pitchRange.min);
  expect(clampPitch(0.5)).toBe(0.5);
  expect(clampPitch(3)).toBe(pitchRange.max);
});
