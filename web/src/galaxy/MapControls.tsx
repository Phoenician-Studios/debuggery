import { useEffect, useId, useState, type Ref } from 'react';
import { SignalGlyph } from '../incidents/SignalGlyph.tsx';
import { StarGlyph } from './StarGlyph.tsx';

interface MapControlsProps {
  onZoom: (factor: number) => void;
  /** Puts the camera back where this view started. */
  onReset: () => void;
  /** The group of buttons, for the map to keep names clear of. */
  ref?: Ref<HTMLDivElement>;
}

/** The buttons in the map's corner, and the key to its symbols. */
export function MapControls({ onZoom, onReset, ref }: MapControlsProps) {
  const [isKeyOpen, setIsKeyOpen] = useState(false);
  const keyId = useId();

  useEffect(() => {
    if (!isKeyOpen) return undefined;
    const closeOnEscape = ({ key }: KeyboardEvent) => key === 'Escape' && setIsKeyOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isKeyOpen]);

  return (
    <div className="map-corner">
      {isKeyOpen && <MapKey id={keyId} />}
      <div ref={ref} className="map-controls" role="group" aria-label="Map">
        <button
          type="button"
          aria-label="What the symbols mean"
          aria-expanded={isKeyOpen}
          aria-controls={isKeyOpen ? keyId : undefined}
          onClick={() => setIsKeyOpen(!isKeyOpen)}
        >
          ?
        </button>
        <button type="button" onClick={onReset} aria-label="Fit the view again">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" />
          </svg>
        </button>
        <button type="button" onClick={() => onZoom(0.75)} aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={() => onZoom(1.33)} aria-label="Zoom out">
          −
        </button>
      </div>
    </div>
  );
}

function MapKey({ id }: { id: string }) {
  return (
    // Takes focus because it scrolls on a short phone, and a keyboard has to be able to scroll it.
    <section id={id} className="map-key" aria-label="Map key" tabIndex={0}>
      <ul>
        <li>
          <StarGlyph difficulty="easy" isLit={false} /> A bug you haven’t solved
        </li>
        <li>
          <StarGlyph difficulty="easy" isLit /> Solved
        </li>
        <li>
          <StarGlyph difficulty="easy" isLit isPerfect /> Solved with 100 points
        </li>
        <li>
          <SignalGlyph difficulty="medium" isResolved={false} /> An incident
        </li>
      </ul>
      <p>Blue-white stars are easy, gold ones are medium and red ones are hard.</p>
      <p>Drag to turn the map.</p>
    </section>
  );
}
