import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { blueprintHref, trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { ticketSale } from './catalog.ts';
import { loadSolvedBlueprints } from './solved.ts';
import { firstDesign } from './ticket-sale/design.ts';
import { SystemDiagram } from './ticket-sale/SystemDiagram.tsx';
import '../practice/practice.css';
import './blueprints.css';

/** The Labs page. With one Blueprint so far, it shows the system that needs repairing. */
export default function LabsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const isSolved = loadSolvedBlueprints(store).includes(ticketSale.id);
  return (
    <div className="practice-list practice-list--wide">
      <h1 ref={headingRef} tabIndex={-1}>
        Labs
      </h1>
      <p>
        Change how a system is built, put it under load and see what breaks. It runs in your
        browser, so you can try as many designs as you like.
      </p>
      <section className="lab" aria-labelledby="ticket-sale-heading">
        <h2 id="ticket-sale-heading">{ticketSale.title}</h2>
        <p>
          {ticketSale.about} About {ticketSale.minutes} min.
          {isSolved && <strong className="lab__done"> Solved</strong>}
        </p>
        <a className="button" href={blueprintHref(ticketSale.id)}>
          {isSolved ? 'Try another design' : 'Open the lab'}&nbsp;→
        </a>
        <SystemDiagram design={firstDesign} />
        <p className="lab__caption">The design the team built for quiet weeks.</p>
      </section>
      <p>
        The <a href={trackHref('system-design')}>System design lessons</a> explain the ideas behind
        it: queues, limits, retries and data in more than one place.
      </p>
    </div>
  );
}
