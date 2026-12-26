import { incidentHref } from '../../bug-hunt/useHashRoute.ts';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { sale } from './afternoon.ts';
import { sums } from './estimate.ts';
import { sweep, timings } from './timings.ts';

/** Shown once a design survives both afternoons. */
export function Walkthrough() {
  return (
    <section className="walkthrough prose" aria-labelledby="walkthrough-heading">
      <h2 id="walkthrough-heading">How to think it through</h2>
      <h3>First decide what can’t wait</h3>
      <ul>
        <li>
          <strong>The order and the stock belong together.</strong> “Order confirmed” is a promise
          that there’s a plant for you. So the shop has to save the order and take the plant out of
          stock before it responds, in one transaction. With the stock on the queue, checkouts look
          at a number that’s out of date and sell plants that are gone. This is called overselling.
        </li>
        <li>
          <strong>The email can wait.</strong> Nobody minds if it arrives a minute later. Inside the
          checkout, it ties the shop to another company: at {sums.orders} orders a second and{' '}
          {sums.checkoutSeconds} seconds each, about {sums.places} checkouts are in progress at
          once, and the servers have {sums.placesThereAre} places. One slow service then stops
          everything in front of it, which is called a cascading failure.
        </li>
      </ul>
      <h3>Two designs that work</h3>
      <p>
        <strong>An outbox and 16 workers, for $164.</strong> The job is saved in the same
        transaction as the order, so there’s never one without the other. A small program, the
        relay, sends saved jobs to the queue every second and tries again when it can’t. The relay
        can send a job twice, so the worker still has to cope with repeats. This is the
        transactional outbox, the usual solution to the{' '}
        <a href={lessonHref('system-two-systems')}>dual-write problem</a>.
      </p>
      <p>
        <strong>Looking for missed orders and 16 workers, for $164.</strong> The server sends the
        job itself, and sometimes that fails. Every {sweep.everySeconds} seconds, a program looks
        for orders older than {sweep.olderThan} seconds without a confirmation, and sends their jobs
        again. This is called reconciliation. It needs no extra table, but a missed order waits
        longer, and it also finds orders whose job is still waiting. With 11 workers or fewer, those
        extra jobs make the line grow faster than it shrinks.
      </p>
      <h3>What both of them need</h3>
      <ul>
        <li>
          <strong>Acknowledge a job when it’s done.</strong> A worker that acknowledges first and
          then stops takes the job with it. That’s at-most-once delivery. Acknowledged afterwards,
          the queue still has the job and hands it to another worker, which is called redelivery.
          That’s at-least-once delivery, and it means that some jobs are done twice.
        </li>
        <li>
          <strong>Make a second time harmless.</strong> A worker that does this is called an{' '}
          <a href={lessonHref('system-idempotency')}>idempotent consumer</a>. Looking up whether the
          email was sent isn’t enough, because a worker can stop after sending it and before writing
          that down. An idempotency key moves the check to the only place that knows: the mail
          provider.
        </li>
        <li>
          <strong>Give up on jobs that can’t work.</strong> In the sale, 1 in{' '}
          {Math.round(1 / sale.brokenOrders)} orders has an invoice that can never be made. Put back
          at the front, each of those poison messages keeps a worker busy for good, and soon there
          are more of them than workers. After a few tries, move the job to a dead-letter queue and
          tell someone.
        </li>
        <li>
          <strong>More workers than the average needs.</strong> A normal day keeps {sums.workers} of
          them busy. In the sale the mail provider is slow for a minute, and about 1,300 jobs pile
          up. How far the workers are behind is called consumer lag. Ten workers finish 20 jobs a
          second and need minutes to catch up, while new orders keep coming. Sixteen need a minute
          and a half.
        </li>
      </ul>
      <h3>What this leaves out</h3>
      <p>
        No queue can promise that an email is sent exactly once, because the mail provider is
        outside your system. At-least-once delivery with an idempotent consumer has the same effect,
        which is often called effectively once. It lasts as long as the provider remembers the key,
        usually about a day. And it only works with a provider that supports keys.
      </p>
      <p>
        A real worker would also stop waiting for a slow provider after a few seconds, with a{' '}
        <a href={lessonHref('system-retries')}>timeout</a>, and for a while stop asking at all, with
        a <a href={lessonHref('system-circuit-breakers')}>circuit breaker</a>. A dead-letter queue
        needs an alert, or nobody will ever look at it. And every queue has a limit of its own: it
        hands a job out again after some time without an acknowledgement, here{' '}
        {timings.handOutAgain} seconds, so a job that takes longer than that is done twice even when
        nothing breaks.
      </p>
      <p>
        To find out what a repeated message does when there’s no key to stop it, try the incident{' '}
        <a href={incidentHref('full-shelves')}>The shop says sold out, but the shelves are full</a>.
      </p>
    </section>
  );
}
