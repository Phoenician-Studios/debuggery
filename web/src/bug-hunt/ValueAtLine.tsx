import type { Probe } from '../levels/recording.ts';
import { indentOf } from '../code/hang.ts';
import { ProbeHits } from './ProbeHits.tsx';

interface ValueAtLineProps {
  probe: Probe;
  /** The line of code it belongs to, which it's indented like. */
  code: string;
}

/** An opened Probe between the lines of code, just above the one it watches. */
export function ValueAtLine({ probe, code }: ValueAtLineProps) {
  return (
    <div className="value-at-line" style={{ '--indent': `${indentOf(code)}ch` }}>
      <ProbeHits probe={probe}>
        <span className="probe-hits__label">{probe.label}</span>
      </ProbeHits>
    </div>
  );
}
