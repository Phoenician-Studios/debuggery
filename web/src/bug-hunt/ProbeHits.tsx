import { useId, type ReactNode } from 'react';
import type { Probe } from '../levels/recording.ts';
import './probes.css';

interface ProbeHitsProps {
  probe: Probe;
  /** The name of the value, where nothing beside it says so. */
  children?: ReactNode;
}

/** Where a Probe's Hits are on the page. */
export const probeHitsId = (probeId: string) => `probe-${probeId}`;

/**
 * What an opened Probe recorded: each Hit, with its step. It can take focus, because the button
 * that opened it is gone by then, and a screen reader then reads the values too.
 */
export function ProbeHits({ probe, children }: ProbeHitsProps) {
  const valuesId = useId();
  return (
    <div
      id={probeHitsId(probe.id)}
      className="probe-hits"
      role="group"
      aria-label={`Inspected: ${probe.label}`}
      aria-describedby={valuesId}
      tabIndex={-1}
    >
      {children}
      {probe.hits.length === 0 ? (
        <span id={valuesId} className="probe-hits__never">
          never reached
        </span>
      ) : (
        <ol id={valuesId}>
          {probe.hits.map(({ step, value }) => (
            <li key={step}>
              <span className="probe-hits__step">step {step}</span> <code>{value}</code>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
