import { hashString, seededRandom } from '../random.ts';
import type { Galaxy } from './galaxies.ts';
import { add, tilt, type Vec3 } from './vec3.ts';

/** Numbers stored per particle: position (3), size, colour (3), opacity, twinkle phase. */
export const floatsPerParticle = 9;

/**
 * Three passes, drawn in this order. Haze and stars add light to what's behind them; dust
 * blocks it, which is what gives the arms their dark lanes.
 */
export interface SkyParticles {
  haze: Float32Array;
  dust: Float32Array;
  stars: Float32Array;
}

interface Particle {
  position: Vec3;
  size: number;
  color: Vec3;
  opacity: number;
}

type Random = () => number;

const starTints = ['#ffffff', '#cfdcff', '#ffe6c4', '#ffd0a8', '#b9ccff'].map(parseColor);
const dustColor = parseColor('#07060c');

/** Builds the whole sky. `detail` scales the particle count, so phones can draw less. */
export function buildSky(galaxies: readonly Galaxy[], detail: number): SkyParticles {
  const built = galaxies.map((galaxy) => buildGalaxy(galaxy, detail));
  return {
    haze: pack(built.flatMap(({ haze }) => haze)),
    dust: pack(built.flatMap(({ dust }) => dust)),
    stars: pack([...farStars(Math.round(2600 * detail)), ...built.flatMap(({ stars }) => stars)]),
  };
}

function buildGalaxy(galaxy: Galaxy, detail: number) {
  const random = seededRandom(hashString(galaxy.id));
  const { look, radius } = galaxy;
  const [core, disc, nursery] = [look.core, look.disc, look.nursery].map(parseColor) as [
    Vec3,
    Vec3,
    Vec3,
  ];
  const count = (perUnitArea: number) => Math.round(perUnitArea * radius * radius * detail);
  const place = (local: Vec3) => add(galaxy.center, tilt(local, galaxy.tilt));
  const many = (total: number, make: () => Particle) => Array.from({ length: total }, make);

  const discStar = (): Particle => {
    const local = discPoint(galaxy, random, 0.3);
    const outness = Math.min(1, Math.hypot(local[0], local[2]) / radius);
    const isNursery = random() < 0.05 * outness;
    const own = starTints[Math.floor(random() * starTints.length)] as Vec3;
    const base = isNursery ? nursery : blend(core, disc, Math.min(1, outness * 1.8));
    return {
      position: place(local),
      size: 0.03 + 0.09 * random() ** 6,
      color: blend(base, own, 0.35),
      opacity: (0.35 + 0.65 * random()) * Math.min(1, 0.08 + outness * 1.8),
    };
  };

  const coreStar = (): Particle => ({
    position: place([
      gaussian(random) * radius * 0.1,
      gaussian(random) * radius * 0.06,
      gaussian(random) * radius * 0.1,
    ]),
    size: 0.025 + 0.045 * random() ** 4,
    color: core,
    opacity: 0.1 + 0.22 * random(),
  });

  const hazeCloud = (): Particle => {
    const local = discPoint(galaxy, random, 0.12);
    const outness = Math.min(1, Math.hypot(local[0], local[2]) / radius);
    const isNursery = outness > 0.25 && random() < 0.22;
    return {
      position: place(local),
      size: radius * (isNursery ? 0.06 + 0.06 * random() : 0.14 + 0.16 * random()),
      color: isNursery ? nursery : blend(core, disc, Math.min(1, outness * 1.7)),
      opacity: isNursery ? 0.2 : 0.1 * (1.2 - outness) * Math.min(1, outness * 2.4),
    };
  };

  const coreGlow = (size: number, opacity: number): Particle => ({
    position: galaxy.center,
    size: radius * size,
    color: core,
    opacity,
  });

  const dustCloud = (): Particle => {
    // Dust sits on the inside edge of each arm, just behind its stars, and clears the core.
    const local = discPoint(galaxy, random, 0.07, -0.32);
    const outness = Math.hypot(local[0], local[2]) / radius;
    return {
      position: place(local),
      size: radius * (0.035 + 0.06 * random()),
      color: dustColor,
      opacity: 0.22 * Math.min(1, Math.max(0, (outness - 0.22) * 6)),
    };
  };

  return {
    haze: [
      ...many(count(2.6), hazeCloud),
      coreGlow(1.6, 0.09),
      coreGlow(0.7, 0.16),
      coreGlow(0.28, 0.42),
    ],
    dust: look.shape === 'elliptical' ? [] : many(count(2.8), dustCloud),
    stars: [...many(count(110), discStar), ...many(count(16), coreStar)],
  };
}

/** A random spot in a galaxy's disc, following its shape. */
function discPoint({ look, radius }: Galaxy, random: Random, spread: number, armOffset = 0): Vec3 {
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
  const reach = 0.06 + 0.94 * random() ** 1.25;
  const arm = Math.floor(random() * look.arms) * ((Math.PI * 2) / look.arms);
  // The logarithm is what makes it a spiral: each arm keeps the same pitch all the way out.
  const angle =
    arm + armOffset + look.twist * Math.log(reach / 0.06) + gaussian(random) * spread * 1.4;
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
      size: 0.9 + 1.5 * random() ** 8,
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
