import { useLayoutEffect, useRef, useState } from 'react';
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hasTriedToPay, setHasTriedToPay] = useState(false);
  const joke = galaxy.kind === 'uncharted' ? galaxy.joke : galaxy.unlock?.joke;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // Closing it, rather than only removing it, gives focus back to the link that opened it.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="paywall"
      aria-labelledby="paywall-heading"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The dialog's content fills it, so a click on the element itself is on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="paywall__content" aria-live="polite">
        {hasTriedToPay ? (
          <Confession galaxy={galaxy} unlockProgress={unlockProgress} />
        ) : (
          <>
            <h2 id="paywall-heading">{galaxy.name} Premium</h2>
            <p className="paywall__price">{joke?.price}</p>
            <p>{joke?.pitch}</p>
            <ul>
              <li>Ad-free vacuum</li>
              <li>Priority access to {galaxy.kind === 'uncharted' ? 'zero' : 'the same'} bugs</li>
              <li>A galaxy-shaped hole in your budget</li>
            </ul>
          </>
        )}
        <div className="paywall__actions">
          {!hasTriedToPay && (
            <button type="button" className="button" onClick={() => setHasTriedToPay(true)}>
              Take my money
            </button>
          )}
          <button type="button" className="button button--quiet" onClick={onClose}>
            {hasTriedToPay ? 'Back to the stars' : 'Maybe later'}
          </button>
        </div>
        {!hasTriedToPay && (
          <p className="paywall__small-print">This is a joke. Nothing is for sale.</p>
        )}
      </div>
    </dialog>
  );
}

function Confession({
  galaxy,
  unlockProgress,
}: Pick<LockedGalaxyDialogProps, 'galaxy' | 'unlockProgress'>) {
  if (galaxy.kind === 'uncharted' || !galaxy.unlock || !unlockProgress) {
    return (
      <>
        <h2 id="paywall-heading">Okay, you got us</h2>
        <p>
          There’s no {galaxy.name} galaxy behind this paywall. We haven’t built it yet. Keep your
          money, and check back once there are bugs in it.
        </p>
      </>
    );
  }
  const { lit, total } = unlockProgress;
  return (
    <>
      <h2 id="paywall-heading">Your money’s no good here</h2>
      <p>
        {galaxy.name} opens by itself once you light every star in{' '}
        {findGalaxy(galaxy.unlock.byFinishing)?.name}. You’ve lit {lit} of {total}.
      </p>
    </>
  );
}
