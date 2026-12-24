import { PartHeading } from '../parts/PartHeading.tsx';
import type { Pin } from './investigation.ts';

/** The evidence the player kept, together in one place so it can be compared. */
export function PinList({
  pins,
  onRemove,
}: {
  pins: readonly Pin[];
  onRemove: (pin: Pin) => void;
}) {
  return (
    <section className="pins" aria-labelledby="pins-heading">
      <PartHeading kind="clue" id="pins-heading">
        Pinned
      </PartHeading>
      {pins.length === 0 ? (
        <p>Pin a log line, a row or a deploy to keep it here.</p>
      ) : (
        <ul>
          {pins.map((pin) => (
            <li key={pin.id}>
              <span className="pins__source">{pin.source}</span>
              <code>{pin.text}</code>
              <button
                type="button"
                className="text-button"
                aria-label={`Unpin ${pin.text}`}
                onClick={() => onRemove(pin)}
              >
                Unpin
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
