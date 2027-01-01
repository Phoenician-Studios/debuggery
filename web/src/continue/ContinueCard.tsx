import { universeHref } from '../addresses/hrefs.ts';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import type { PickUp } from './pickUp.ts';

const labels: Record<PickUp['reason'], (section: string) => string> = {
  plan: (section) => section,
  'left off': (section) => `Where you left off in ${section}`,
  next: (section) => `Next in ${section}`,
};

interface ContinueCardProps {
  /** What to go on with, the likeliest first. */
  pickUps: readonly PickUp[];
  /** The player hasn't started anything yet. */
  isNew: boolean;
}

/** What to go on with, and why it's this one. */
export function ContinueCard({ pickUps: [first, second], isNew }: ContinueCardProps) {
  if (!first) {
    return (
      <section className="continue" aria-labelledby="continue-heading">
        <h2 id="continue-heading">You’ve finished everything.</h2>
        <a className="button" href={universeHref}>
          Back to the map →
        </a>
      </section>
    );
  }
  return (
    <section className="continue" aria-labelledby="continue-heading">
      <p className="continue__label">
        <SectionIcon section={first.icon} />
        {isNew ? 'Start here' : labels[first.reason](first.section)}
      </p>
      <h2 id="continue-heading">{first.title}</h2>
      <a className="button" href={first.href}>
        {first.reason === 'next' ? 'Start' : 'Continue'}
        <span className="visually-hidden">: {first.title}</span> →
      </a>
      {second && (
        <p className="continue__second">
          {labels[second.reason](second.section)}: <a href={second.href}>{second.title}</a>
        </p>
      )}
    </section>
  );
}
