import { z } from 'zod/mini';
import type { CodeLanguage } from '../editor/languages.ts';

/** A step in a track that gets harder as it goes. */
export interface Stage {
  id: string;
  name: string;
  /** What the reader can do after it. */
  goal: string;
}

/** How a track's examples are written, and whether the player can change and run them. */
interface Track {
  name: string;
  about: string;
  /** What a lesson's code blocks are marked with. */
  codeBlock: 'ts' | 'tsx' | 'java' | 'sql';
  language: CodeLanguage;
  /** Only the browser's own language runs on the site. CI runs the rest. */
  runsInBrowser: boolean;
  /** In reading order. Left out when a track is one plain list. */
  stages?: readonly Stage[];
}

/** The subjects lessons are grouped by, in the order they're listed. */
const trackList = {
  javascript: {
    name: 'JavaScript and TypeScript',
    about: 'Change any example and run it to see what happens.',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
  },
  math: {
    name: 'Math',
    about: 'The math behind everyday code, easiest first. The examples are TypeScript you can run.',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'everyday-numbers',
        name: 'Everyday numbers',
        goal: 'Spot the number and condition bugs that show up in ordinary code.',
      },
      {
        id: 'measuring',
        name: 'Measuring',
        goal: 'Say how slow something is, and what more data will do to it.',
      },
      {
        id: 'chance',
        name: 'Chance',
        goal: 'Work out how likely something is before it happens in production.',
      },
      {
        id: 'systems-and-models',
        name: 'Systems and models',
        goal: 'Follow the math behind load, experiments, encryption and AI.',
      },
    ],
  },
  'system-design': {
    name: 'System design',
    about: 'Why systems fail, and what each fix costs. The examples are small models you can run.',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'when-a-call-fails',
        name: 'When a call fails',
        goal: 'Keep one broken service from taking the others down with it.',
      },
      {
        id: 'when-traffic-grows',
        name: 'When traffic grows',
        goal: 'Choose what to answer now, what to put off and what to turn away.',
      },
      {
        id: 'when-data-is-in-two-places',
        name: 'When data is in two places',
        goal: 'Say which copy can be wrong, for how long, and who will notice.',
      },
      {
        id: 'putting-it-together',
        name: 'Putting a design together',
        goal: 'Size a system before you build it, and know whether it works once people use it.',
      },
    ],
  },
  java: {
    name: 'Java',
    about: 'The language itself. Every example is a whole program for Java 27.',
    codeBlock: 'java',
    language: 'java',
    runsInBrowser: false,
  },
  spring: {
    name: 'Spring Boot',
    about: 'Building a backend with Spring Boot 4. Start with the Java lessons if Java is new.',
    codeBlock: 'java',
    language: 'java',
    runsInBrowser: false,
  },
  react: {
    name: 'React',
    about: 'How React 19 decides what to draw, and when.',
    codeBlock: 'tsx',
    language: 'typescript',
    runsInBrowser: false,
  },
  angular: {
    name: 'Angular',
    about: 'Angular 22: signals, standalone components and inject().',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: false,
  },
  databases: {
    name: 'Databases',
    about: 'What PostgreSQL 19 does with your queries, and with two people at once.',
    codeBlock: 'sql',
    language: 'sql',
    runsInBrowser: false,
  },
} as const satisfies Record<string, Track>;

export type TrackId = keyof typeof trackList;

export const trackIds = Object.keys(trackList) as TrackId[];
export const trackIdSchema = z.enum(trackIds);

export function findTrack(id: TrackId): Track {
  return trackList[id];
}
