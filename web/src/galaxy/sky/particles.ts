import { hashString, seededRandom } from '../../random.ts';
import type { Galaxy } from '../galaxies.ts';
import type { Vec3 } from '../vec3.ts';

/** Numbers stored per particle: position (3), size, colour (3), opacity, twinkle phase. */
export const floatsPerParticle = 9;

/** Where a spiral's arms begin, as a share of its radius. The gas painted under them agrees. */
export const innerReach = 0.06;

/** One galaxy's particles, placed around its own centre so the whole thing can turn. */
export interface GalaxyParticles {
  galaxy: Galaxy;
  stars: Float32Array;
  /** Soft glows drawn over the stars: the core, and clouds where new stars form. */
  haze: Float32Array;
}

export interface Sky {
  farStars: Float32Array;
  galaxies: readonly GalaxyParticles[];
}

interface Particle {
  position: Vec3;
  size: number;
  color: Vec3;
  opacity: number;
}

type Random = () => number;

const starTints = ['#ffffff', '#cfdcff', '#ffe6c4', '#ffd0a8', '#b9ccff'].map(parseColor);

/** Builds the whole sky. `detail` scales the particle count, so phones can draw less. */
export function buildSky(galaxies: readonly Galaxy[], detail: number): Sky {
  return {
    farStars: pack(farStars(Math.round(4200 * detail))),
    galaxies: galaxies.map((galaxy) => buildGalaxy(galaxy, detail)),
  };
}

function buildGalaxy(galaxy: Galaxy, detail: number): GalaxyParticles {
  const random = seededRandom(hashString(galaxy.id));
  const { look, radius } = galaxy;
  const [core, disc, nursery] = [look.core, look.disc, look.nursery].map(parseColor) as [
    Vec3,
    Vec3,
    Vec3,
  ];
  const count = (perUnitArea: number) => Math.round(perUnitArea * radius * radius * detail);
  const many = (total: number, make: () => Particle) => Array.from({ length: total }, make);

  const discStar = (): Particle => {
    const local = discPoint(galaxy, random, 0.3);
    const outness = Math.min(1, Math.hypot(local[0], local[2]) / radius);
    const isNursery = random() < 0.05 * outness;
    const own = starTints[Math.floor(random() * starTints.length)] as Vec3;
    const base = isNursery ? nursery : blend(core, disc, Math.min(1, outness * 1.8));
    return {
      position: local,
      size: 0.016 + 0.07 * random() ** 10,
      color: blend(base, own, 0.35),
      opacity: (0.3 + 0.7 * random()) * Math.min(1, 0.08 + outness * 1.8),
    };
  };

  const coreStar = (): Particle => ({
    position: [
      gaussian(random) * radius * 0.1,
      gaussian(random) * radius * 0.06,
      gaussian(random) * radius * 0.1,
    ],
    size: 0.025 + 0.045 * random() ** 4,
    color: core,
    opacity: 0.1 + 0.22 * random(),
  });

  const hazeCloud = (): Particle => {
    const local = discPoint(galaxy, random, 0.12);
    const outness = Math.min(1, Math.hypot(local[0], local[2]) / radius);
    const isNursery = outness > 0.25 && random() < 0.22;
    return {
      position: local,
      size: radius * (isNursery ? 0.06 + 0.06 * random() : 0.14 + 0.16 * random()),
      color: isNursery ? nursery : blend(core, disc, Math.min(1, outness * 1.7)),
      opacity: isNursery ? 0.07 : 0.06 * (1.2 - outness) * Math.min(1, outness * 2.4),
    };
  };

  const coreGlow = (size: number, opacity: number): Particle => ({
    position: [0, 0, 0],
    size: radius * size,
    color: core,
    opacity,
  });

  return {
    galaxy,
    stars: pack([...many(count(210), discStar), ...many(count(34), coreStar)]),
    haze: pack([
      ...many(count(look.shape === 'elliptical' ? 2.6 : 0.5), hazeCloud),
      coreGlow(1.3, 0.04),
      coreGlow(0.42, 0.16),
      coreGlow(0.13, 0.9),
    ]),
  };
}

/** A random spot in a galaxy's disc, following its shape. */
function discPoint({ look, radius }: Galaxy, random: Random, spread: number): Vec3 {
  const height = gaussian(random) * radius * 0.018;
  if (look.shape === 'elliptical') {
    return [
      gaussian(random) * radius * 0.36,
      gaussian(random) * radius * 0.2,
      gaussian(random) * radius * 0.26,
    ];
  }
  if (look.shape === 'ring') {
    const angle = random() * Math.PI * 2;
    const distance = radius * (0.78 + gaussian(random) * 0.08);
    return [Math.sin(angle) * distance, height, Math.cos(angle) * distance];
  }
  const reach = innerReach + (1 - innerReach) * random() ** 1.25;
  const arm = Math.floor(random() * look.arms) * ((Math.PI * 2) / look.arms);
  // The logarithm is what makes it a spiral: each arm keeps the same pitch all the way out.
  const angle = arm + look.twist * Math.log(reach / innerReach) + gaussian(random) * spread * 1.4;
  return [
    Math.sin(angle) * reach * radius + gaussian(random) * radius * 0.02,
    height,
    Math.cos(angle) * reach * radius + gaussian(random) * radius * 0.02,
  ];
}

function farStars(count: number): Particle[] {
  const random = seededRandom(7);
  return Array.from({ length: count }, () => {
    const height = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const flat = Math.sqrt(1 - height * height);
    const distance = 420;
    return {
      position: [
        Math.cos(angle) * flat * distance,
        height * distance,
        Math.sin(angle) * flat * distance,
      ],
      size: 0.5 + 1.5 * random() ** 14,
      color: starTints[Math.floor(random() * starTints.length)] as Vec3,
      opacity: 0.2 + 0.7 * random() ** 2,
    };
  });
}

function pack(particles: readonly Particle[]): Float32Array {
  const random = seededRandom(particles.length);
  const packed = new Float32Array(particles.length * floatsPerParticle);
  particles.forEach(({ position, size, color, opacity }, index) => {
    packed.set([...position, size, ...color, opacity, random()], index * floatsPerParticle);
  });
  return packed;
}

/** Reads a #rrggbb colour as three numbers from 0 to 1. */
export function parseColor(hex: string): Vec3 {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function blend(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Normally distributed, centred on 0 (Box–Muller). */
function gaussian(random: Random): number {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}
