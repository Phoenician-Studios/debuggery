import type { Vec3 } from './vec3.ts';

/** Only the parts of a Level that decide where it sits on the map. */
export interface Chartable {
  language: string;
  topics: readonly string[];
}

/** A group of Levels about the same kind of problem. */
export interface Constellation {
  id: string;
  name: string;
  about: string;
  color: string;
  /** Direction from the galaxy's core, in radians. 0 points at the viewer. */
  angle: number;
  holds: (level: Chartable) => boolean;
}

/** How a galaxy is drawn. None of this affects where its Levels go. */
export interface GalaxyLook {
  shape: 'spiral' | 'ring' | 'elliptical';
  arms: number;
  /** How tightly the arms wind. */
  twist: number;
  core: string;
  disc: string;
  /** Pink-ish knots where new stars form, scattered along the arms. */
  nursery: string;
}

interface GalaxyBase {
  id: string;
  name: string;
  center: Vec3;
  radius: number;
  /** Lean around the x and z axes, in radians. */
  tilt: readonly [x: number, z: number];
  look: GalaxyLook;
}

/** What the pretend paywall in front of a galaxy says. Nobody is ever asked for money. */
export interface PaywallJoke {
  price: string;
  pitch: string;
}

/** A galaxy that has Levels. */
export interface ChartedGalaxy extends GalaxyBase {
  kind: 'charted';
  languages: readonly string[];
  /**
   * Most specific first, because a Level joins the first one that holds it. Players see them
   * the other way round: the broadest group, which takes whatever is left, is where to start.
   */
  constellations: readonly Constellation[];
  /** Stays locked until every star in this other galaxy is lit. */
  unlock?: { byFinishing: string; joke: PaywallJoke };
}

/** A galaxy with no Levels yet. The paywall is the only thing there. */
export interface UnchartedGalaxy extends GalaxyBase {
  kind: 'uncharted';
  joke: PaywallJoke;
}

export type Galaxy = ChartedGalaxy | UnchartedGalaxy;

const isAbout =
  (...topics: string[]) =>
  (level: Chartable) =>
    topics.some((topic) => level.topics.includes(topic));

const everythingElse = () => true;

const javascript: ChartedGalaxy = {
  id: 'javascript',
  name: 'JavaScript & TypeScript',
  kind: 'charted',
  languages: ['javascript', 'typescript'],
  center: [0, 0, 0],
  radius: 10,
  tilt: [0, 0],
  look: {
    shape: 'spiral',
    arms: 2,
    twist: 2.5,
    core: '#ffdba6',
    disc: '#9fbcff',
    nursery: '#ff7f9d',
  },
  constellations: [
    {
      id: 'security',
      name: 'Security',
      about: 'Holes an attacker could walk through',
      color: '#ff8a78',
      angle: Math.PI * 0.82,
      holds: isAbout('security'),
    },
    {
      id: 'types',
      name: 'Types',
      about: 'TypeScript that promises more than it checks',
      color: '#7fe3dc',
      angle: Math.PI * 1.3,
      holds: (level) => level.language === 'typescript',
    },
    {
      id: 'async',
      name: 'Async',
      about: 'Promises, awaiting and things happening out of order',
      color: '#a4c4ff',
      angle: Math.PI * 0.32,
      holds: isAbout('async/await', 'promises'),
    },
    {
      id: 'pitfalls',
      name: 'Language pitfalls',
      about: 'JavaScript doing what you wrote, not what you meant',
      color: '#ffd97a',
      angle: Math.PI * 1.85,
      holds: everythingElse,
    },
  ],
};

const java: ChartedGalaxy = {
  id: 'java',
  name: 'Java',
  kind: 'charted',
  languages: ['java'],
  unlock: {
    byFinishing: 'javascript',
    joke: {
      price: '3 AbstractPaymentFactoryBeans',
      pitch: 'Billed yearly, in one very long transaction.',
    },
  },
  center: [23, 4, -13],
  radius: 7.5,
  tilt: [0.18, -0.22],
  look: {
    shape: 'spiral',
    arms: 4,
    twist: 1.9,
    core: '#ffe9c9',
    disc: '#f2a37e',
    nursery: '#ff6f61',
  },
  constellations: [
    {
      id: 'security',
      name: 'Security',
      about: 'Holes an attacker could walk through',
      color: '#ff8a78',
      angle: Math.PI,
      holds: isAbout('security'),
    },
    {
      id: 'persistence',
      name: 'Persistence',
      about: 'JPA, Hibernate and the queries they really send',
      color: '#ffc58f',
      angle: Math.PI * 0.28,
      holds: isAbout('JPA'),
    },
    {
      id: 'spring',
      name: 'Spring',
      about: 'Proxies, transactions and other framework magic',
      color: '#a8e6b0',
      angle: Math.PI * 1.7,
      holds: everythingElse,
    },
  ],
};

export const galaxies: readonly Galaxy[] = [
  javascript,
  java,
  {
    id: 'python',
    name: 'Python',
    kind: 'uncharted',
    joke: { price: '$4.99 per indent', pitch: 'Tabs cost extra.' },
    center: [-25, 3, -12],
    radius: 6.5,
    tilt: [0.3, 0.35],
    look: {
      shape: 'spiral',
      arms: 2,
      twist: 3.4,
      core: '#fff0b8',
      disc: '#7db4e6',
      nursery: '#ffe07a',
    },
  },
  {
    id: 'rust',
    name: 'Rust',
    kind: 'uncharted',
    joke: { price: '$899 a month', pitch: 'You may borrow this galaxy, but never own it.' },
    center: [-12, 7, -32],
    radius: 6,
    tilt: [0.5, -0.4],
    look: {
      shape: 'ring',
      arms: 1,
      twist: 0,
      core: '#ffd2b0',
      disc: '#e8794a',
      nursery: '#ffb08a',
    },
  },
  {
    id: 'go',
    name: 'Go',
    kind: 'uncharted',
    joke: { price: '$12, err', pitch: 'You must check whether the payment failed. Every time.' },
    center: [12, 8, -36],
    radius: 5,
    tilt: [-0.2, 0.5],
    look: {
      shape: 'elliptical',
      arms: 1,
      twist: 0,
      core: '#e2fbff',
      disc: '#6fd0e4',
      nursery: '#bff3ff',
    },
  },
];

export const chartedGalaxies = galaxies.filter((galaxy) => galaxy.kind === 'charted');

export function findGalaxy(id: string | undefined): Galaxy | undefined {
  return galaxies.find((galaxy) => galaxy.id === id);
}

export function findChartedGalaxy(id: string | undefined): ChartedGalaxy | undefined {
  return chartedGalaxies.find((galaxy) => galaxy.id === id);
}
