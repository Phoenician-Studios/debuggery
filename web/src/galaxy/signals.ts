import type { Vec3 } from './vec3.ts';

/** The near edge of the universe, where the camera looks across empty space. */
const rim = { center: [0, 0, -6], radius: 20, height: -1.5 } as const;
/**
 * Radians from the point nearest the camera. The first is on the left, clear of the zoom buttons,
 * and later Incidents go around to the right.
 */
const firstAngle = -0.85;
const spacing = 0.55;

/** Where an Incident's signal comes from: open space, outside every galaxy. */
export function signalPosition(index: number): Vec3 {
  const angle = firstAngle + index * spacing;
  return [
    rim.center[0] + rim.radius * Math.sin(angle),
    rim.height,
    rim.center[2] + rim.radius * Math.cos(angle),
  ];
}
