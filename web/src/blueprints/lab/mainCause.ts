interface Slowness {
  /** In seconds, when the sample ended. */
  at: number;
  requests: number;
  poorRequests: number;
}

/** One slow answer means nothing. A sample counts as slow from this share on. */
const slow = 0.05;

/**
 * What the most slow requests were waiting for, and when that began. A short hiccup early on
 * doesn't count for more than what spoiled the rest. Undefined when nothing was slow.
 */
export function mainCause<Sample extends Slowness, Cause>(
  samples: readonly Sample[],
  causeOf: (sample: Sample) => Cause,
): { id: Cause; at: number } | undefined {
  const causes = new Map<Cause, { at: number; poorRequests: number }>();
  for (const sample of samples) {
    if (sample.poorRequests <= sample.requests * slow) continue;
    const cause = causeOf(sample);
    const { at, poorRequests } = causes.get(cause) ?? { at: sample.at, poorRequests: 0 };
    causes.set(cause, { at, poorRequests: poorRequests + sample.poorRequests });
  }
  const [worst] = [...causes].sort(([, a], [, b]) => b.poorRequests - a.poorRequests);
  return worst && { id: worst[0], at: worst[1].at };
}
