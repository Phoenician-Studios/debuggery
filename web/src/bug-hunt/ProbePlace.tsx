import type { Probe } from '../levels/recording.ts';

interface ProbePlaceProps {
  probe: Probe;
  /** Every Probe of the Level. When they're in several files, the place names the file. */
  probes: readonly Probe[];
}

/** Which line a Probe belongs to. */
export function ProbePlace({ probe, probes }: ProbePlaceProps) {
  const isInOneFile = probes.every(({ file }) => file === probe.file);
  return (
    <span className="probe-place">
      just before line {probe.line}
      {!isInOneFile && ` of ${probe.file.split('/').at(-1)}`}
    </span>
  );
}
