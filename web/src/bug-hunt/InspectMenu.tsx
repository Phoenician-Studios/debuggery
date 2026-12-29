import { useId, useRef } from 'react';
import type { Probe } from '../levels/recording.ts';
import { ProbePlace } from './ProbePlace.tsx';
import { scoringRules } from './scoring.ts';

interface InspectMenuProps {
  /** In the order of the code. */
  probes: readonly Probe[];
  openedProbeIds: readonly string[];
  isScored: boolean;
  onOpen: (probe: Probe) => void;
}

/** One button that offers every Probe still closed, for windows without room for a list of them. */
export function InspectMenu({ probes, openedProbeIds, isScored, onOpen }: InspectMenuProps) {
  const id = useId();
  const menuRef = useRef<HTMLUListElement>(null);
  const closedProbes = probes.filter((probe) => !openedProbeIds.includes(probe.id));
  if (closedProbes.length === 0) return null;
  return (
    <>
      <button type="button" className="button button--quiet inspect-button" popoverTarget={id}>
        Inspect a value{' '}
        {isScored && <span className="probe-cost">−{scoringRules.perProbe} points</span>}
      </button>
      <ul
        ref={menuRef}
        id={id}
        className="inspect-menu"
        popover="auto"
        aria-label="Values you can inspect"
      >
        {closedProbes.map((probe) => (
          <li key={probe.id}>
            <button
              type="button"
              onClick={() => {
                menuRef.current?.hidePopover();
                onOpen(probe);
              }}
            >
              <span>
                <span className="visually-hidden">Inspect</span> {probe.label}{' '}
                <ProbePlace probe={probe} probes={probes} />
              </span>{' '}
              {isScored && <span className="probe-cost">−{scoringRules.perProbe}</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
