import { z } from 'zod/mini';

/**
 * The ideas that lessons teach, and that Problems, Levels and Incidents practice. They're all
 * tagged from this list, the main idea first. It's how a Problem finds the lesson to read first
 * and a lesson finds the Problems to try next.
 */
const concepts = {
  variables: { name: 'Variables', about: 'Names for values, and the types of those values.' },
  strings: { name: 'Strings', about: 'Text, and taking it apart.' },
  'control-flow': {
    name: 'Control flow',
    about: 'Which code runs, and how often: conditions and loops.',
  },
  functions: { name: 'Functions', about: 'Parameters, return values and scope.' },
  classes: { name: 'Classes', about: 'Data together with the methods that work on it.' },
  arrays: { name: 'Arrays', about: 'Ordered lists: reading, slicing and building them.' },
  references: {
    name: 'References',
    about: 'Several names or fields that lead to the same object.',
  },
  'maps-and-sets': {
    name: 'Maps and sets',
    about: 'Finding a value by its key in constant time on average.',
  },
  sorting: { name: 'Sorting', about: 'Putting items in order with a comparator.' },
  stacks: { name: 'Stacks', about: 'Last in, first out.' },
  closures: { name: 'Closures', about: 'Functions that keep access to the variables around them.' },
  timers: { name: 'Timers', about: 'Running code later, and canceling it.' },
  async: {
    name: 'Asynchronous code',
    about: 'Work that finishes later: promises, async and await.',
  },
  recursion: { name: 'Recursion', about: 'Functions that call themselves.' },
  'sliding-window': {
    name: 'Sliding window',
    about: 'Moving a range along a sequence instead of checking every range.',
  },
  graphs: { name: 'Graphs', about: 'Nodes, and the edges that connect them.' },
  narrowing: { name: 'Type narrowing', about: 'Checks that give a value a more specific type.' },
  conversions: {
    name: 'Type conversion',
    about: 'Converting a value to another type, on purpose or not.',
  },
  dates: { name: 'Dates and times', about: 'Calendar days, moments in time and time zones.' },
  remainders: { name: 'Modulo', about: 'What is left over after dividing.' },
  logic: { name: 'Boolean logic', about: 'Combining conditions with and, or and not.' },
  binary: { name: 'Binary numbers', about: 'Numbers written with ones and zeros.' },
  decimals: {
    name: 'Floating-point numbers',
    about: 'Fractions stored in a fixed number of bits, so most are rounded.',
  },
  percentiles: {
    name: 'Percentiles',
    about: 'The value that a given share of the measurements stay at or below.',
  },
  logarithms: {
    name: 'Logarithms',
    about: 'How often a number can be divided by a base before it reaches 1.',
  },
  growth: { name: 'Growth rates', about: 'How fast a cost rises as the input grows.' },
  counting: { name: 'Combinatorics', about: 'How many combinations or orders there are.' },
  probability: { name: 'Probability', about: 'How likely something is.' },
  collisions: { name: 'Collisions', about: 'Different inputs that get the same hash or id.' },
  'expected-value': { name: 'Expected value', about: 'What something costs or brings on average.' },
  waiting: {
    name: 'Queueing theory',
    about: 'How long requests wait for a busy server. Not the queue data structure.',
  },
  sampling: { name: 'Sampling', about: 'Estimating something about a whole from a part of it.' },
  'public-keys': {
    name: 'Public-key cryptography',
    about: 'Keys in pairs: one to share, one to keep secret.',
  },
  vectors: { name: 'Vectors', about: 'Lists of numbers that can be compared and transformed.' },
  slopes: {
    name: 'Derivatives and gradients',
    about: 'How fast a function changes, and in which direction.',
  },
  equality: { name: 'Equality', about: 'When two values count as the same.' },
  exceptions: { name: 'Exceptions', about: 'Raising errors, and handling them.' },
  concurrency: { name: 'Concurrency', about: 'Several tasks in progress during the same period.' },
  'dependency-injection': {
    name: 'Dependency injection',
    about: 'A class gets the objects it needs from outside.',
  },
  'http-apis': { name: 'HTTP APIs', about: 'Requests, responses and status codes.' },
  validation: { name: 'Input validation', about: 'Checking data where it enters the program.' },
  configuration: { name: 'Configuration', about: 'Settings that differ between environments.' },
  persistence: { name: 'Persistence', about: 'Storing objects in a database.' },
  transactions: { name: 'Transactions', about: 'Changes that are all saved or none of them.' },
  state: { name: 'State', about: 'The data a component keeps while it is on the screen.' },
  effects: { name: 'Effects', about: 'Keeping something outside in step with the state.' },
  accessibility: {
    name: 'Accessibility',
    about: 'Pages that work with a keyboard and with a screen reader.',
  },
  css: { name: 'CSS', about: 'Which styles apply, and where the boxes go.' },
  rendering: {
    name: 'Rendering',
    about: 'How a page gets on the screen, and how long that takes.',
  },
  events: { name: 'DOM events', about: 'Clicks and keys, and which elements hear about them.' },
  components: { name: 'Components', about: 'The parts a user interface is built from.' },
  generics: {
    name: 'Generics',
    about: 'Code that works for many types and is still type-checked.',
  },
  memory: {
    name: 'Memory management',
    about: 'What keeps an object in memory, and what frees it.',
  },
  locks: { name: 'Locks', about: 'Letting one task at a time use something.' },
  proxies: {
    name: 'Proxies',
    about: 'Objects that wrap another one and add behavior to its calls.',
  },
  resilience: { name: 'Resilience', about: 'Staying useful while something else is slow or down.' },
  security: { name: 'Security', about: 'Who may do what, and how that is enforced.' },
  forms: { name: 'Forms', about: 'Reading and checking what people enter.' },
  queries: { name: 'Database queries', about: 'How a database finds rows, and what that costs.' },
  joins: { name: 'Joins', about: 'Putting the rows of two tables together.' },
  aggregates: {
    name: 'Grouping rows',
    about: 'One result, such as a sum, for each group of rows.',
  },
  retries: { name: 'Retries', about: 'Sending a request again after it failed.' },
  idempotency: {
    name: 'Idempotency',
    about: 'Doing something twice has the same effect as doing it once.',
  },
  caching: { name: 'Caching', about: 'Keeping a result to use again.' },
  'rate-limiting': {
    name: 'Rate limiting',
    about: 'How many requests each caller may make in a period.',
  },
  'message-queues': {
    name: 'Message queues',
    about: 'Messages kept until a consumer has processed them.',
  },
  'load-balancing': { name: 'Load balancing', about: 'Spreading requests over several servers.' },
  containers: {
    name: 'Containers',
    about: 'Isolated processes that share a kernel, and the limits they run with.',
  },
  deployments: {
    name: 'Deployments',
    about: 'Replacing the version that is running without losing requests.',
  },
  sharding: { name: 'Sharding', about: 'Splitting data over several databases, a part on each.' },
  estimating: {
    name: 'Back-of-the-envelope estimation',
    about: 'Rough numbers for load and storage before building.',
  },
  coupling: {
    name: 'Coupling and cohesion',
    about: 'What depends on what, and which code belongs together.',
  },
  architecture: {
    name: 'Architecture styles',
    about: 'How an application is divided into parts that are deployed together or apart.',
  },
  'language-models': {
    name: 'Language models',
    about: 'Models that generate text, and the requests an application sends them.',
  },
  'tool-use': {
    name: 'Tool use',
    about:
      'A model asks the application to call a function, and the application decides whether to run it.',
  },
  monitoring: {
    name: 'Monitoring',
    about: 'Measuring a running system, and alerting when it fails.',
  },
  replication: { name: 'Replication', about: 'Copies of the same data on several servers.' },
  debugging: { name: 'Debugging', about: 'Finding the cause of a failure and correcting it.' },
  'code-review': { name: 'Code review', about: 'Reading a change before it is merged.' },
  testing: { name: 'Testing', about: 'Code that checks other code.' },
  reactive: {
    name: 'Reactive programming',
    about: 'Streams of values that run once something subscribes.',
  },
  observables: {
    name: 'Observables',
    about: 'Values that arrive over time, for whoever subscribes.',
  },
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
