import { add, distance, dot, mix, scale, subtract, type Vec3 } from './vec3.ts';

/** Where the camera is: orbiting a target at some distance, looking straight at it. */
export interface Pose {
  target: Vec3;
  yaw: number;
  /** 0 looks along the galactic plane, π/2 looks straight down on it. */
  pitch: number;
  distance: number;
}

/** The part of the canvas that isn't covered by the star index, in CSS pixels. */
export interface FreeArea {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Everything needed to draw one frame. The shader and `project` do the same sums with it. */
export interface Lens {
  eye: Vec3;
  right: Vec3;
  up: Vec3;
  forward: Vec3;
  /** Pixels per unit at a depth of 1. */
  focal: number;
  /** Where the target lands on the canvas, in CSS pixels. */
  centerX: number;
  centerY: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
  /** Pixels per world unit at this point. */
  scale: number;
  isInFront: boolean;
}

const halfFieldOfView = Math.tan((24 * Math.PI) / 180);
export const pitchRange = { min: 0.15, max: 1.45 };

function focalLength(area: FreeArea): number {
  return area.height / 2 / halfFieldOfView;
}

export function lensFor(pose: Pose, area: FreeArea): Lens {
  const { yaw, pitch } = pose;
  const backward: Vec3 = [
    Math.cos(pitch) * Math.sin(yaw),
    Math.sin(pitch),
    Math.cos(pitch) * Math.cos(yaw),
  ];
  return {
    eye: add(pose.target, scale(backward, pose.distance)),
    right: [Math.cos(yaw), 0, -Math.sin(yaw)],
    up: [-Math.sin(pitch) * Math.sin(yaw), Math.cos(pitch), -Math.sin(pitch) * Math.cos(yaw)],
    forward: scale(backward, -1),
    focal: focalLength(area),
    centerX: area.left + area.width / 2,
    centerY: area.top + area.height / 2,
  };
}

export function project(point: Vec3, lens: Lens): ScreenPoint {
  const fromEye = subtract(point, lens.eye);
  const depth = dot(fromEye, lens.forward);
  const pixelsPerUnit = lens.focal / Math.max(depth, 0.01);
  return {
    x: lens.centerX + dot(fromEye, lens.right) * pixelsPerUnit,
    y: lens.centerY - dot(fromEye, lens.up) * pixelsPerUnit,
    scale: pixelsPerUnit,
    isInFront: depth > 0.05,
  };
}

/** How far back to stand so a flat disc of this radius fits inside the free area. */
export function distanceToFit(radius: number, pitch: number, area: FreeArea): number {
  const acrossWidth = radius / Math.max(area.width / 2, 1);
  const acrossHeight = (radius * Math.sin(pitch)) / Math.max(area.height / 2, 1);
  return focalLength(area) * Math.max(acrossWidth, acrossHeight) * 1.12;
}

export function clampPitch(pitch: number): number {
  return Math.min(pitchRange.max, Math.max(pitchRange.min, pitch));
}

/**
 * The pose part of the way through a flight, with `t` from 0 to 1. Long trips pull back in
 * the middle, so you see where you're going instead of skimming through the stars.
 */
export function poseAlongFlight(from: Pose, to: Pose, t: number): Pose {
  // Leaves quickly and settles slowly, so arriving feels like coming to rest.
  const eased = 1 - (1 - t * t * (3 - 2 * t)) ** 2.2;
  const trip = distance(from.target, to.target);
  const pullBack = Math.sin(Math.PI * eased) * trip * 0.3;
  return {
    target: mix(from.target, to.target, eased),
    yaw: from.yaw + shortestTurn(from.yaw, to.yaw) * eased,
    pitch: from.pitch + (to.pitch - from.pitch) * eased,
    // Distances span a few hundredfold, so ease their ratio rather than their difference.
    distance: from.distance * Math.pow(to.distance / from.distance, eased) + pullBack,
  };
}

function shortestTurn(from: number, to: number): number {
  const fullTurn = Math.PI * 2;
  return ((((to - from + Math.PI) % fullTurn) + fullTurn) % fullTurn) - Math.PI;
}
