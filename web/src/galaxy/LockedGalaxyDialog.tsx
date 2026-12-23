import { useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';
import type { GalaxyProgress } from './access.ts';
import { findGalaxy, type Galaxy } from './galaxies.ts';

interface LockedGalaxyDialogProps {
  galaxy: Galaxy;
  /** Stars lit in the galaxy that unlocks this one, when there is such a galaxy. */
  unlockProgress: GalaxyProgress | null;
  onClose: () => void;
}

/** A paywall that takes no money, because there's nothing for sale. */
export function LockedGalaxyDialog({ galaxy, unlockProgress, onClose }: LockedGalaxyDialogProps) {
  const [hasTriedToPay, setHasTriedToPay] = useState(false);
  const joke = galaxy.kind === 'uncharted' ? galaxy.joke : galaxy.unlock?.joke;

  return (
    <ModalDialog labelledBy="paywall-heading" className="paywall" onClose={onClose}>
      <div className="modal__content" aria-live="polite">
        {hasTriedToPay ? (
          <Confession galaxy={galaxy} unlockProgress={unlockProgress} />
        ) : (
          <>
            <h2 id="paywall-heading">{galaxy.name} Premium</h2>
            <p className="paywall__price">{joke?.price}</p>
            <p>{joke?.pitch}</p>
            <ul>
              <li>No ads</li>
              <li>Priority access to {galaxy.kind === 'uncharted' ? 'zero' : 'the same'} bugs</li>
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

function Confession({
  galaxy,
  unlockProgress,
}: Pick<LockedGalaxyDialogProps, 'galaxy' | 'unlockProgress'>) {
  if (galaxy.kind === 'uncharted' || !galaxy.unlock || !unlockProgress) {
    return (
      <>
        <h2 id="paywall-heading">It doesn’t exist yet</h2>
        <p>There are no {galaxy.name} levels yet, so there’s nothing to buy.</p>
      </>
    );
  }
  const { lit, total } = unlockProgress;
  return (
    <>
      <h2 id="paywall-heading">You can’t buy this one</h2>
      <p>
        {galaxy.name} opens when every star in {findGalaxy(galaxy.unlock.byFinishing)?.name} is lit.
        You’ve lit {lit} of {total}.
      </p>
    </>
  );
}
