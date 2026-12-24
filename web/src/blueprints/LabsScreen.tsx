import type { ReactNode } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { interviews } from '../interviews/catalog.ts';
import { blueprintHref, interviewHref, trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { orderConfirmations, shortLinks, ticketSale, type BlueprintSummary } from './catalog.ts';
import { firstDesign as firstOrderConfirmations } from './order-confirmations/design.ts';
import { SystemDiagram as OrderConfirmationsDiagram } from './order-confirmations/SystemDiagram.tsx';
import { firstDesign as firstShortLinks } from './short-links/design.ts';
import { SystemDiagram as ShortLinksDiagram } from './short-links/SystemDiagram.tsx';
import { loadSolvedBlueprints } from './solved.ts';
import { firstDesign as firstTicketSale } from './ticket-sale/design.ts';
import { SystemDiagram as TicketSaleDiagram } from './ticket-sale/SystemDiagram.tsx';
import '../practice/practice.css';
import './blueprints.css';

/** The Labs page. Every Blueprint shows the system that needs repairing. */
export default function LabsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const solved = loadSolvedBlueprints(store);
  return (
    <div className="practice-list practice-list--wide">
      <h1 ref={headingRef} tabIndex={-1}>
        System design labs
      </h1>
      <p>
        Change how a system is built, put it under load and see what breaks. It runs in your
        browser, so you can try as many designs as you like.
      </p>
      <div className="labs">
        <LabCard lab={ticketSale} isSolved={solved.includes(ticketSale.id)}>
          <TicketSaleDiagram design={firstTicketSale} />
        </LabCard>
        <LabCard lab={shortLinks} isSolved={solved.includes(shortLinks.id)}>
          <ShortLinksDiagram design={firstShortLinks} />
        </LabCard>
        <LabCard lab={orderConfirmations} isSolved={solved.includes(orderConfirmations.id)}>
          <OrderConfirmationsDiagram design={firstOrderConfirmations} />
        </LabCard>
      </div>
      <section className="practice-interviews" aria-labelledby="practice-interviews">
        <h2 id="practice-interviews">Practice interview</h2>
        <p>One open question, as an interviewer would ask it. You answer in your own words.</p>
        {interviews.map(({ id, title, question }) => (
          <article key={id}>
            <h3 id={`${id}-heading`}>{title}</h3>
            <p>{question}</p>
            <a className="button" href={interviewHref(id)} aria-describedby={`${id}-heading`}>
              Start the interview&nbsp;→
            </a>
          </article>
        ))}
      </section>
      <p>
        The <a href={trackHref('system-design')}>System design lessons</a> explain the ideas behind
        both: queues, limits, retries and data in more than one place.
      </p>
    </div>
  );
}

interface LabCardProps {
  lab: BlueprintSummary;
  isSolved: boolean;
  /** The design it starts from. */
  children: ReactNode;
}

function LabCard({ lab, isSolved, children }: LabCardProps) {
  const headingId = `${lab.id}-heading`;
  return (
    <section className="lab" aria-labelledby={headingId}>
      <h2 id={headingId}>{lab.title}</h2>
      <p>
        {lab.about} About {lab.minutes} min.
        {isSolved && <strong className="lab__done"> Solved</strong>}
      </p>
      <a className="button" href={blueprintHref(lab.id)} aria-describedby={headingId}>
        {isSolved ? 'Try another design' : 'Open the lab'}&nbsp;→
      </a>
      <div className="lab__design">{children}</div>
      <p className="lab__caption">The design the team starts with.</p>
    </section>
  );
}
