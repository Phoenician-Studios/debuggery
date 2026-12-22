export type Vec3 = readonly [x: number, y: number, z: number];

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subtract(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(a: Vec3, factor: number): Vec3 {
  return [a[0] * factor, a[1] * factor, a[2] * factor];
}

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function mix(a: Vec3, b: Vec3, t: number): Vec3 {
  return add(a, scale(subtract(b, a), t));
}

/** Leans a point around the x axis, then the z axis. */
export function tilt([x, y, z]: Vec3, [aroundX, aroundZ]: readonly [number, number]): Vec3 {
  const y1 = y * Math.cos(aroundX) - z * Math.sin(aroundX);
  const z1 = y * Math.sin(aroundX) + z * Math.cos(aroundX);
  return [
    x * Math.cos(aroundZ) - y1 * Math.sin(aroundZ),
    x * Math.sin(aroundZ) + y1 * Math.cos(aroundZ),
    z1,
  ];
}
