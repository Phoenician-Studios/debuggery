export type Source = 'replica' | 'primary-for-a-while' | 'wait' | 'primary';

export interface ReplicaSettings {
  /** The average, in milliseconds. */
  lag: number;
  source: Source;
  /** How long someone's reads go to the primary after a save, in seconds. */
  primarySeconds: number;
}

export const limits = { lag: { min: 10, max: 5000 }, primarySeconds: { min: 1, max: 30 } };
export const people = 1000;

/** When each person opens a page, in seconds after they saved. */
export const pageTimes = [0.2, 1, 3, 10] as const;

/** One of the page openings, for everyone. */
export interface PageView {
  seconds: number;
  /** Read from the replica, with their change in it. */
  fromReplica: number;
  fromPrimary: number;
  /** Read from the replica before their change had reached it. */
  outOfDate: number;
}

export interface ReplicaReport {
  pages: PageView[];
  /** People who had at least one page without their change. */
  confused: number;
  /** Share of all the reads that the primary had to answer. */
  onPrimary: number;
  /** How long the first page waited for the replica on average, in milliseconds. */
  firstPageWait: number;
}

/**
 * How long one change takes to reach the replica. Most arrive sooner than the average and a few
 * much later, which is an exponential distribution. The people are spread evenly over it.
 */
export function lagFor(person: number, average: number): number {
  return -average * Math.log(1 - (person + 0.5) / people);
}

/** Everyone saves a change and then opens a few pages. */
export function readBack({ lag, source, primarySeconds }: ReplicaSettings): ReplicaReport {
  const lags = Array.from({ length: people }, (_, person) => lagFor(person, lag));
  const pages = pageTimes.map((seconds): PageView => {
    const usesPrimary =
      source === 'primary' || (source === 'primary-for-a-while' && seconds < primarySeconds);
    if (usesPrimary) return { seconds, fromReplica: 0, fromPrimary: people, outOfDate: 0 };
    const behind = source === 'wait' ? 0 : lags.filter((delay) => delay > seconds * 1000).length;
    return { seconds, fromReplica: people - behind, fromPrimary: 0, outOfDate: behind };
  });
  const [firstPage] = pageTimes;
  const waits = lags.map((delay) => Math.max(0, delay - firstPage * 1000));
  const primaryReads = pages.reduce((sum, { fromPrimary }) => sum + fromPrimary, 0);

  return {
    pages,
    // A change that has arrived stays, so whoever sees an old page saw one the first time too.
    confused: Math.max(...pages.map(({ outOfDate }) => outOfDate)),
    onPrimary: primaryReads / (people * pages.length),
    firstPageWait: source === 'wait' ? waits.reduce((sum, wait) => sum + wait, 0) / people : 0,
  };
}
