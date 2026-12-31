import type { PageLanguage } from '../code/colorFile.ts';
import type { CodeLanguage } from '../code/languages.ts';
import type { Depth } from './depth.ts';
import type { TrackId } from './trackIds.ts';

/** A step in a track that gets harder as it goes. */
export interface Stage {
  id: string;
  name: string;
  /** What the reader can do after it. */
  goal: string;
  depth: Depth;
}

/** A subject: what it's about, how its examples are written, and the stages it's read in. */
interface Track {
  name: string;
  about: string;
  /** The track to read first, for somebody new to both. */
  after?: TrackId;
  /** What a lesson's code blocks are marked with. */
  codeBlock: 'ts' | 'tsx' | 'java' | 'python' | 'sql';
  language: CodeLanguage;
  /** What else a file of an example can be in. */
  otherLanguages?: readonly PageLanguage[];
  /** Only the browser's own language runs on the site. CI runs the rest. */
  runsInBrowser: boolean;
  /** In reading order. The first one covers the basics, and none is easier than the one before. */
  stages: readonly Stage[];
}

const tracks: Readonly<Record<TrackId, Track>> = {
  javascript: {
    name: 'JavaScript and TypeScript',
    about: 'Change any example and run it to see what happens.',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'the-basics',
        name: 'The basics',
        goal: 'Read a small program, and write one of your own.',
        depth: 'basics',
      },
      {
        id: 'values-and-functions',
        name: 'Values and functions',
        goal: 'Follow what a value is, who else can change it, and when a result arrives.',
        depth: 'basics',
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        goal: 'Let the compiler catch mistakes before the code runs.',
        depth: 'everyday',
      },
      {
        id: 'data-in-and-out',
        name: 'Data in and out',
        goal: 'Read, check and save text, dates and JSON without losing anything.',
        depth: 'everyday',
      },
      {
        id: 'talking-to-a-server',
        name: 'Talking to a server',
        goal: 'Send a request, read the response, and explain cookies, caching and CORS.',
        depth: 'everyday',
      },
      {
        id: 'patterns',
        name: 'Patterns for coding problems',
        goal: 'See which of four shapes a new problem has, and start from there.',
        depth: 'everyday',
      },
      {
        id: 'tests',
        name: 'Tests',
        goal: 'Write tests that fail when the code is wrong, and only then.',
        depth: 'everyday',
      },
      {
        id: 'busy-code',
        name: 'When a lot happens at once',
        goal: 'Explain what runs first, how many requests to send, and why memory keeps growing.',
        depth: 'deep',
      },
    ],
  },
  browser: {
    name: 'HTML, CSS and the browser',
    about: 'What a browser does with your page. The examples ran in Chromium.',
    after: 'javascript',
    codeBlock: 'ts',
    language: 'typescript',
    otherLanguages: ['html', 'css'],
    runsInBrowser: false,
    stages: [
      {
        id: 'structure',
        name: 'Structure',
        goal: 'Pick elements that a keyboard and a screen reader can use without extra code.',
        depth: 'basics',
      },
      {
        id: 'style-and-layout',
        name: 'Style and layout',
        goal: 'Predict which rule wins, how big a box gets and what ends up in front.',
        depth: 'basics',
      },
      {
        id: 'a-page-that-responds',
        name: 'A page that responds',
        goal: 'Predict who hears a click, and handle it in the right place.',
        depth: 'basics',
      },
      {
        id: 'a-page-that-is-safe',
        name: 'A page that is safe',
        goal: 'Show what a stranger typed without running it.',
        depth: 'everyday',
      },
      {
        id: 'a-page-that-remembers',
        name: 'A page that remembers',
        goal: 'Choose where a page keeps its data, and cope when that data is old or gone.',
        depth: 'everyday',
      },
      {
        id: 'a-page-that-is-fast',
        name: 'A page that is fast',
        goal: 'Explain how a page gets on the screen, and find what holds it up.',
        depth: 'deep',
      },
    ],
  },
  debugging: {
    name: 'Debugging and code review',
    about:
      'How to find the cause of a bug and fix it for good, and how to review a colleague’s change.',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'see-it-fail',
        name: 'See it fail',
        goal: 'Make a bug happen on purpose, and see what the program was doing.',
        depth: 'basics',
      },
      {
        id: 'find-the-cause',
        name: 'Find the cause',
        goal: 'Rule out most of the code, and test your explanation for the rest.',
        depth: 'basics',
      },
      {
        id: 'fix-it-for-good',
        name: 'Fix it for good',
        goal: 'Correct the mistake itself, and prove that the bug is gone.',
        depth: 'basics',
      },
      {
        id: 'review-a-change',
        name: 'Review a change',
        goal: 'Read a pull request, prove what’s wrong with it, and say what has to change before it’s merged.',
        depth: 'everyday',
      },
    ],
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
        depth: 'basics',
      },
      {
        id: 'measuring',
        name: 'Measuring',
        goal: 'Say how slow something is, and what more data will do to it.',
        depth: 'everyday',
      },
      {
        id: 'chance',
        name: 'Chance',
        goal: 'Work out how likely something is before it happens in production.',
        depth: 'everyday',
      },
      {
        id: 'systems-and-models',
        name: 'Systems and models',
        goal: 'Follow the math behind load, experiments, encryption and AI.',
        depth: 'deep',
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
        id: 'where-to-start',
        name: 'Where to start',
        goal: 'Get from “design this” to a design you can defend, one step at a time.',
        depth: 'basics',
      },
      {
        id: 'when-a-call-fails',
        name: 'When a call fails',
        goal: 'Keep one broken service from taking the others down with it.',
        depth: 'basics',
      },
      {
        id: 'when-traffic-grows',
        name: 'When traffic grows',
        goal: 'Choose what to answer now, what to put off and what to turn away.',
        depth: 'everyday',
      },
      {
        id: 'running-in-production',
        name: 'Running in production',
        goal: 'Write a program that can be limited, stopped and replaced at any time.',
        depth: 'everyday',
      },
      {
        id: 'when-data-is-in-two-places',
        name: 'When data is in two places',
        goal: 'Say which copy can be wrong, for how long, and who will notice.',
        depth: 'deep',
      },
      {
        id: 'putting-it-together',
        name: 'Putting a design together',
        goal: 'Put numbers on a design, and know whether it works in use.',
        depth: 'deep',
      },
    ],
  },
  'software-architecture': {
    name: 'Software architecture',
    about: 'How to divide an application into parts, and what each way of doing it costs.',
    after: 'system-design',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'inside-one-application',
        name: 'Inside one application',
        goal: 'Say where one module ends and the next one begins, and why.',
        depth: 'basics',
      },
      {
        id: 'one-application-or-many',
        name: 'One application or many',
        goal: 'Choose between a monolith and microservices, and defend the choice.',
        depth: 'everyday',
      },
    ],
  },
  'ai-engineering': {
    name: 'AI engineering',
    about:
      'How to build on a language model: what you send, what it may do, and what can go wrong.',
    after: 'javascript',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: true,
    stages: [
      {
        id: 'calling-a-model',
        name: 'Calling a model',
        goal: 'Say what a model receives with each request, and check what comes back.',
        depth: 'basics',
      },
      {
        id: 'giving-it-tools',
        name: 'Giving it tools',
        goal: 'Let a model use your code without letting it decide who may do what.',
        depth: 'everyday',
      },
      {
        id: 'sharing-tools',
        name: 'Sharing tools',
        goal: 'Say what MCP standardizes, and what a server still has to do itself.',
        depth: 'deep',
      },
    ],
  },
  java: {
    name: 'Java',
    about: 'The language itself. Every example is a whole program for Java 27.',
    codeBlock: 'java',
    language: 'java',
    runsInBrowser: false,
    stages: [
      {
        id: 'the-basics',
        name: 'The basics',
        goal: 'Read a small program, and write one of your own.',
        depth: 'basics',
      },
      {
        id: 'objects-and-collections',
        name: 'Objects and collections',
        goal: 'Compare objects properly, and pick a collection that fits.',
        depth: 'basics',
      },
      {
        id: 'everyday-java',
        name: 'Everyday Java',
        goal: 'Read and write the Java in a modern codebase, with its tests.',
        depth: 'everyday',
      },
      {
        id: 'threads-and-memory',
        name: 'Threads and memory',
        goal: 'Share data between threads safely, and find what keeps memory from coming back.',
        depth: 'deep',
      },
    ],
  },
  python: {
    name: 'Python',
    about: 'The language itself. Every example is a whole program for Python 3.15.',
    codeBlock: 'python',
    language: 'python',
    runsInBrowser: false,
    stages: [
      {
        id: 'the-basics',
        name: 'The basics',
        goal: 'Read a small program, and write one of your own.',
        depth: 'basics',
      },
      {
        id: 'everyday-python',
        name: 'Everyday Python',
        goal: 'Use the parts of Python that its own libraries are built from, and explain how they work.',
        depth: 'everyday',
      },
    ],
  },
  spring: {
    name: 'Spring Boot',
    about: 'Building a backend with Spring Boot 4.',
    after: 'java',
    codeBlock: 'java',
    language: 'java',
    runsInBrowser: false,
    stages: [
      {
        id: 'a-working-api',
        name: 'A working API',
        goal: 'Build an API that checks what comes in and saves it.',
        depth: 'basics',
      },
      {
        id: 'ready-for-users',
        name: 'Ready for users',
        goal: 'Keep data consistent, pages quick and strangers out, and test all of it.',
        depth: 'everyday',
      },
      {
        id: 'behind-the-annotations',
        name: 'Behind the annotations',
        goal: 'Explain what an annotation really does, and what happens when a pool runs dry.',
        depth: 'deep',
      },
      {
        id: 'webflux',
        name: 'WebFlux',
        goal: 'Decide whether you need WebFlux, and avoid its quiet mistakes.',
        depth: 'deep',
      },
    ],
  },
  react: {
    name: 'React',
    about: 'How React 19 decides what to render, and when.',
    after: 'javascript',
    codeBlock: 'tsx',
    language: 'typescript',
    runsInBrowser: false,
    stages: [
      {
        id: 'building-blocks',
        name: 'Building blocks',
        goal: 'Build a screen from components, and respond when somebody clicks.',
        depth: 'basics',
      },
      {
        id: 'state-on-a-page',
        name: 'State on a page',
        goal: 'Predict what a component shows after a click, and why.',
        depth: 'basics',
      },
      {
        id: 'real-screens',
        name: 'Real screens',
        goal: 'Build a screen that saves, loads, fails politely and has tests.',
        depth: 'everyday',
      },
      {
        id: 'drawing-too-often',
        name: 'When it renders too often',
        goal: 'Find out why a component re-renders, and stop an effect that never ends.',
        depth: 'deep',
      },
    ],
  },
  angular: {
    name: 'Angular',
    about: 'Angular 22: signals, standalone components and inject().',
    after: 'javascript',
    codeBlock: 'ts',
    language: 'typescript',
    runsInBrowser: false,
    stages: [
      {
        id: 'a-first-screen',
        name: 'A first screen',
        goal: 'Build a screen from components, with its data in a service.',
        depth: 'basics',
      },
      {
        id: 'real-data',
        name: 'Real data',
        goal: 'Load, change and save data, and test the screen that does it.',
        depth: 'everyday',
      },
      {
        id: 'when-it-surprises-you',
        name: 'When it surprises you',
        goal: 'Work out why a page doesn’t update, or why Angular won’t start.',
        depth: 'deep',
      },
    ],
  },
  databases: {
    name: 'SQL and databases',
    about:
      'How to query data with PostgreSQL 19, keep it correct, and find out why a query is slow.',
    codeBlock: 'sql',
    language: 'sql',
    runsInBrowser: false,
    stages: [
      {
        id: 'asking-for-rows',
        name: 'Reading and changing rows',
        goal: 'Write a query that filters, joins and groups, and change only the rows you mean to.',
        depth: 'basics',
      },
      {
        id: 'rules-for-the-data',
        name: 'Rules for the data',
        goal: 'Design tables that refuse wrong data, save changes that belong together as one, and never run input as SQL.',
        depth: 'basics',
      },
      {
        id: 'harder-questions',
        name: 'Harder questions',
        goal: 'Report by category, day or rank, and answer a question in several steps.',
        depth: 'everyday',
      },
      {
        id: 'finding-rows-fast',
        name: 'Finding rows fast',
        goal: 'Read a query plan and know which index would help.',
        depth: 'everyday',
      },
      {
        id: 'sql-from-your-code',
        name: 'SQL from your code',
        goal: 'Send a query from TypeScript, Java or Python, and know what comes back.',
        depth: 'everyday',
      },
      {
        id: 'two-people-at-once',
        name: 'Two people at once',
        goal: 'Say what goes wrong when two people change the same row, prevent it, and change a table that is in use.',
        depth: 'deep',
      },
    ],
  },
};

export function findTrack(id: TrackId): Track {
  return tracks[id];
}
