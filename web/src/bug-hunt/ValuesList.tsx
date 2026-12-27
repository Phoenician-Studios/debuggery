import type { Probe } from '../levels/recording.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { ProbeHits } from './ProbeHits.tsx';
import { ProbePlace } from './ProbePlace.tsx';
import { scoringRules } from './scoring.ts';
import type { PointedProbe } from './usePointedProbe.ts';

interface ValuesListProps {
  /** In the order of the code. */
  probes: readonly Probe[];
  openedProbeIds: readonly string[];
  isScored: boolean;
  pointed: PointedProbe;
  onOpen: (probe: Probe) => void;
}

/** Every Probe of a Level in one place beside the code, where opening one moves no line of it. */
export function ValuesList({ probes, openedProbeIds, isScored, pointed, onOpen }: ValuesListProps) {
  return (
    <section className="values-list" aria-labelledby="values-heading">
      <PartHeading kind="evidence" id="values-heading">
        Values from the run
      </PartHeading>
      <p className="values-list__intro">
        Recorded while the code ran.
        {isScored && ` Each one costs ${scoringRules.perProbe} points.`}
      </p>
      <ul>
        {probes.map((probe) => (
          <li
            key={probe.id}
            onMouseEnter={() => pointed.hover(probe)}
            onMouseLeave={() => pointed.hover(null)}
            onFocus={() => pointed.focus(probe)}
            onBlur={() => pointed.focus(null)}
          >
            <span className="values-list__name">
              {probe.label} <ProbePlace probe={probe} probes={probes} />
            </span>
            {openedProbeIds.includes(probe.id) ? (
              <ProbeHits probe={probe} />
            ) : (
              <button
                type="button"
                className="button button--quiet inspect-button"
                onClick={() => onOpen(probe)}
              >
                Inspect <span className="visually-hidden">{probe.label}</span>{' '}
                {isScored && <span className="probe-cost">−{scoringRules.perProbe}</span>}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
