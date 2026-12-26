import { count } from '../lab/format.ts';
import { weekday } from './afternoon.ts';
import { sums } from './estimate.ts';
import { confirmedWithinSeconds } from './targets.ts';
import { requestsPerServer, servers, timings } from './timings.ts';

/** What a player reads before the first run, one design step at a time. */
export const brief = {
  requirements: (
    <>
      <p>
        An online shop sells houseplants. When someone checks out, it saves the order, reserves the
        plant, makes an invoice and emails it with a confirmation. Another company delivers the
        email. Some afternoons the checkout hangs, and customers write that they never heard about
        their order.
      </p>
      <p>
        People have to be able to check out, and they need a confirmation. Three things must always
        be true. <strong>No plant is sold that isn’t in stock.</strong>{' '}
        <strong>Every order gets its confirmation</strong>, or is set aside so that a person can
        look at it. And <strong>nobody gets one twice</strong>, or for an order that doesn’t exist.
      </p>
      <p>
        There are also targets for how fast a checkout is, how soon the confirmation arrives (
        {confirmedWithinSeconds} seconds for 95 of 100) and what the afternoon costs.
      </p>
      <p>
        Payment, delivery and returns are left out. Once a design meets every target, it goes
        through a big sale, when more than one thing stops working.
      </p>
    </>
  ),
  facts: (
    <>
      <p>
        Work out how many orders come in, what happens to the servers when the email is slow, and
        how many workers would keep up.
      </p>
      <h3>The orders</h3>
      <ul>
        <li>
          In the {sums.busyHours} busy hours of a day there are{' '}
          <strong>{count(sums.ordersADay)} orders</strong>.
        </li>
        <li>
          One plant is wanted more than all others: {weekday.scarce.share * 100} of 100 orders are
          for it, and there are only <strong>{weekday.scarce.stock}</strong>. It sells out during
          the afternoon.
        </li>
        <li>
          Someone who waits <strong>{timings.patience} seconds</strong> leaves. The server doesn’t
          notice, and finishes their order.
        </li>
      </ul>
      <h3>The machines</h3>
      <ul>
        <li>
          There are <strong>{servers} servers</strong>, and each works on{' '}
          <strong>{requestsPerServer} checkouts at a time</strong>.
        </li>
        <li>
          A checkout takes <strong>{timings.serverWork} seconds</strong>, plus{' '}
          <strong>{timings.saveOrder}</strong> to save the order and reserve the plant. Making the
          invoice takes <strong>{timings.makeInvoice}</strong>.
        </li>
        <li>
          The mail provider takes <strong>{timings.sendEmail} seconds</strong> for an email. Now and
          then it’s slow for a minute, and takes <strong>{weekday.slowMail.seconds} seconds</strong>
          . About 1 in 100 calls fails, and works when you try again.
        </li>
        <li>
          A <strong>message queue</strong> is ready to use. It holds jobs until a worker takes them.
          When a job isn’t acknowledged within {timings.handOutAgain} seconds, the queue gives it to
          another worker.
        </li>
      </ul>
    </>
  ),
  calls: (
    <>
      <p>The shop has one call that matters here:</p>
      <ul>
        <li>
          <strong>Check out</strong> takes an order, and responds with “order confirmed” or “sold
          out”.
        </li>
      </ul>
      <p>
        There are two tables. <strong>orders</strong> has the order, and whether its confirmation
        was sent. <strong>plants</strong> has how many of each are left. One transaction can change
        both. A <strong>job</strong> on the queue holds the number of an order.
      </p>
      <p>
        What has to be finished before the shop may say “order confirmed”? What can wait a minute
        without anybody minding? And if a worker gets the same job twice, how would it know?
      </p>
    </>
  ),
  firstDesign: (
    <p>
      The checkout does everything itself, one step after another. The team has set up a queue and
      two workers, but nothing uses them yet. Follow one order through the shop. Then change what
      you want.
    </p>
  ),
};
