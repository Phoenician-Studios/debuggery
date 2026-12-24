import { z } from 'zod/mini';

/**
 * The ideas that lessons teach, and that Problems, Levels and Incidents practice. They're all
 * tagged from this list, the main idea first. It's how a Problem finds the lesson to read first
 * and a lesson finds the Problems to try next.
 */
const concepts = {
  variables: { name: 'Variables', about: 'Names for values, and the types they have.' },
  strings: { name: 'Strings', about: 'Text, and taking it apart.' },
  'control-flow': { name: 'Conditions and loops', about: 'What runs, and how often.' },
  functions: { name: 'Functions', about: 'What goes in, and what comes out.' },
  classes: { name: 'Classes', about: 'Data together with the rules for it.' },
  arrays: { name: 'Arrays', about: 'Walking, slicing and building lists.' },
  references: { name: 'References', about: 'When two names lead to the same object.' },
  'maps-and-sets': { name: 'Map and Set', about: 'Looking things up without searching.' },
  sorting: { name: 'Sorting', about: 'Putting things in the order you mean.' },
  stacks: { name: 'Stacks', about: 'Last in, first out.' },
  closures: { name: 'Closures', about: 'Functions that remember.' },
  timers: { name: 'Timers', about: 'Running something later, or not at all.' },
  async: { name: 'Async', about: 'Promises, and waiting for them.' },
  recursion: { name: 'Recursion', about: 'Functions that call themselves.' },
  'sliding-window': { name: 'Sliding windows', about: 'Following a stretch along a list.' },
  graphs: { name: 'Graphs', about: 'Things that point at each other.' },
  narrowing: { name: 'Narrowing', about: 'Ruling types out, one check at a time.' },
  conversions: { name: 'Conversions', about: 'Turning a value into another type.' },
  dates: { name: 'Dates', about: 'Days, months and time zones.' },
  remainders: { name: 'Remainders', about: 'What is left over after dividing.' },
  logic: { name: 'Logic', about: 'Combining conditions, and undoing them.' },
  binary: { name: 'Binary', about: 'Numbers as ones and zeros.' },
  decimals: { name: 'Decimals', about: 'Fractions a computer can only store roughly.' },
  percentiles: {
    name: 'Percentiles',
    about: 'What most people get, and what the unlucky ones get.',
  },
  logarithms: { name: 'Logarithms', about: 'How many times you can halve something.' },
  growth: { name: 'Growth', about: 'How a total climbs as the input does.' },
  counting: { name: 'Counting', about: 'How many ways there are, without listing them.' },
  probability: { name: 'Probability', about: 'How likely something is.' },
  collisions: { name: 'Collisions', about: 'Two different things that get the same id.' },
  'expected-value': { name: 'Expected value', about: 'What something costs or saves on average.' },
  waiting: {
    name: 'Waiting lines',
    about: 'What happens when work arrives faster than it clears.',
  },
  sampling: { name: 'Sampling', about: 'Judging the whole from a part of it.' },
  'public-keys': { name: 'Public keys', about: 'Agreeing on a secret while others listen.' },
  vectors: { name: 'Vectors', about: 'Lists of numbers you can compare and transform.' },
  slopes: { name: 'Slopes', about: 'Which way is down, and how steep it is.' },
  equality: { name: 'Equality', about: 'When two values count as the same.' },
  exceptions: { name: 'Exceptions', about: 'What happens when something fails.' },
  concurrency: { name: 'Concurrency', about: 'Two things running at the same moment.' },
  'dependency-injection': {
    name: 'Dependency injection',
    about: 'Being handed what you need.',
  },
  'http-apis': { name: 'HTTP APIs', about: 'Requests, answers and status codes.' },
  validation: { name: 'Validation', about: 'Checking what comes in at the edge.' },
  configuration: { name: 'Configuration', about: 'Settings that differ between places.' },
  persistence: { name: 'Persistence', about: 'Objects that live in a database.' },
  transactions: { name: 'Transactions', about: 'All of it, or none of it.' },
  state: { name: 'State', about: 'What a screen remembers.' },
  effects: { name: 'Effects', about: 'Keeping up with something outside.' },
  components: { name: 'Components', about: 'Pieces of a screen, and what they pass along.' },
  generics: { name: 'Generics', about: 'Code that works for many types and stays checked.' },
  memory: { name: 'Memory', about: 'What keeps an object alive.' },
  locks: { name: 'Locks', about: 'Taking turns, and waiting forever.' },
  proxies: { name: 'Proxies', about: 'What a framework puts around your class.' },
  resilience: { name: 'Resilience', about: 'Coping when something else is slow or down.' },
  security: { name: 'Security', about: 'Who may do what.' },
  forms: { name: 'Forms', about: 'Taking in what people type.' },
  queries: { name: 'Queries', about: 'How a database finds your rows.' },
  retries: { name: 'Retries', about: 'Trying again without making it worse.' },
  idempotency: { name: 'Idempotency', about: 'Doing it twice changes nothing more.' },
  caching: { name: 'Caching', about: 'Keeping an answer to use again.' },
  'rate-limiting': { name: 'Rate limiting', about: 'How much each caller may ask for.' },
  'message-queues': { name: 'Message queues', about: 'Work that waits for its turn.' },
  'load-balancing': { name: 'Load balancing', about: 'Sharing requests between servers.' },
  sharding: { name: 'Sharding', about: 'Each database keeps a part of the data.' },
  estimating: { name: 'Estimating', about: 'Rough numbers, before you build.' },
  monitoring: { name: 'Monitoring', about: 'Seeing trouble before people report it.' },
  replication: { name: 'Replication', about: 'The same data in several places.' },
  testing: { name: 'Testing', about: 'Finding out before your users do.' },
  reactive: { name: 'Reactive code', about: 'Describing work that runs once somebody asks.' },
  observables: { name: 'Observables', about: 'Values that arrive over time.' },
} as const satisfies Record<string, { name: string; about: string }>;

export type ConceptId = keyof typeof concepts;

export const conceptIds = Object.keys(concepts) as ConceptId[];
export const conceptIdSchema = z.enum(conceptIds);

export function conceptName(id: ConceptId): string {
  return concepts[id].name;
}

/** The items tagged with at least one of these concepts, those that share the most first. */
export function relatedBy<T extends { concepts: readonly ConceptId[] }>(
  wanted: readonly ConceptId[],
  items: readonly T[],
): T[] {
  const shared = (item: T) => item.concepts.filter((id) => wanted.includes(id)).length;
  return items.filter((item) => shared(item) > 0).toSorted((a, b) => shared(b) - shared(a));
}
