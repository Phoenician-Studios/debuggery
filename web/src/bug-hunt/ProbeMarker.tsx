import type { Probe } from '../levels/recording.ts';
import { scoringRules } from './scoring.ts';

interface ProbeMarkerProps {
  probe: Probe;
  isOpen: boolean;
  canOpen: boolean;
  isScored: boolean;
  onOpen: (probeId: string) => void;
}

/** A Probe sits just above the line it watches. Opening it shows each Hit, and costs points in a scored round. */
export function ProbeMarker({ probe, isOpen, canOpen, isScored, onOpen }: ProbeMarkerProps) {
  if (!isOpen) {
    return (
      <button
        type="button"
        className="probe probe--closed"
        disabled={!canOpen}
        onClick={() => onOpen(probe.id)}
      >
        🔍 Inspect: {probe.label}
        {isScored && <span className="probe__cost"> −{scoringRules.perProbe}</span>}
      </button>
    );
  }
  return (
    <div className="probe probe--open" role="group" aria-label={`Inspected: ${probe.label}`}>
      <span className="probe__label">🔍 {probe.label}</span>
      {probe.hits.length === 0 ? (
        <span className="probe__never">never reached</span>
      ) : (
        <ol className="probe__hits">
          {probe.hits.map((hit) => (
            <li key={hit.step}>
              <span className="probe__step">step {hit.step}</span> <code>{hit.value}</code>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
