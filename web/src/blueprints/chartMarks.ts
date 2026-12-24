export interface Mark {
  /** Seconds after the doors open. */
  at: number;
  /** `2`, or `2–4` where several are too close together to tell apart. */
  label: string;
}

/** Marks closer than this share of the chart would have their numbers on top of each other. */
const closest = 0.08;

/** Numbers moments from 1, in the order given, which is earliest first. */
export function marksFor(moments: readonly number[], end: number): Mark[] {
  const groups: { at: number; first: number; last: number }[] = [];
  moments.forEach((at, index) => {
    const group = groups.at(-1);
    if (group && at - group.at < end * closest) group.last = index + 1;
    else groups.push({ at, first: index + 1, last: index + 1 });
  });
  return groups.map(({ at, first, last }) => ({
    at,
    label: first === last ? String(first) : `${first}–${last}`,
  }));
}
