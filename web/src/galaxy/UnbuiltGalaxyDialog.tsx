import { useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';
import type { UnchartedGalaxy } from './galaxies.ts';
import './paywall.css';

interface UnbuiltGalaxyDialogProps {
  galaxy: UnchartedGalaxy;
  onClose: () => void;
}

/** A paywall that takes no money, because there's nothing for sale. */
export function UnbuiltGalaxyDialog({ galaxy, onClose }: UnbuiltGalaxyDialogProps) {
  const [hasTriedToPay, setHasTriedToPay] = useState(false);
  const { name, joke } = galaxy;

  return (
    <ModalDialog labelledBy="paywall-heading" className="paywall" onClose={onClose}>
      <div className="modal__content" aria-live="polite">
        {hasTriedToPay ? (
          <>
            <h2 id="paywall-heading">It doesn’t exist yet</h2>
            <p>There are no {name} bugs yet, so there’s nothing to buy.</p>
          </>
        ) : (
          <>
            <h2 id="paywall-heading">{name} Premium</h2>
            <p className="paywall__price">{joke.price}</p>
            <p>{joke.pitch}</p>
            <ul>
              <li>No ads</li>
              <li>Priority access to zero bugs</li>
            </ul>
          </>
        )}
        <div className="modal__actions">
          {!hasTriedToPay && (
            <button type="button" className="button" onClick={() => setHasTriedToPay(true)}>
              Take my money
            </button>
          )}
          <button type="button" className="button button--quiet" onClick={onClose}>
            {hasTriedToPay ? 'Back to the map' : 'Maybe later'}
          </button>
        </div>
        {!hasTriedToPay && (
          <p className="paywall__small-print">This is a joke. Nothing is for sale.</p>
        )}
      </div>
    </ModalDialog>
  );
}
