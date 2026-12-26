import type { ClearableStore } from '../bug-hunt/progress.ts';
import { universeHref } from '../addresses/hrefs.ts';
import { SectionIcon } from '../menu/SectionIcon.tsx';
import { pickUpsFor, type PickUp } from './pickUp.ts';

const labels: Record<PickUp['reason'], (section: string) => string> = {
  plan: (section) => section,
  'left off': (section) => `Where you left off in ${section}`,
  next: (section) => `Next in ${section}`,
};

/** What a returning player goes on with, where a new visitor finds the bug to try. */
export default function ContinueCard({ store }: { store: ClearableStore }) {
  const [first, second] = pickUpsFor(store);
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
        {labels[first.reason](first.section)}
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
