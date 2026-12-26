import { databaseQueries } from './design.ts';
import { requestsPerServer, timings } from './timings.ts';
import { hallSize } from './words.ts';

/** What a player reads before the first run, one design step at a time. */
export const brief = {
  requirements: (
    <>
      <p>
        The Paper Lanterns are playing one night, in a hall with {hallSize} seats. When a show like
        this last went on sale, the site stopped responding, and two people were sold the same seat.
      </p>
      <p>
        People have to be able to see which seats are free, claim one and pay for it. Two things
        must always be true, however busy it gets: <strong>no seat is sold twice</strong>, and{' '}
        <strong>nobody pays for a seat they’ve lost</strong>. Next to those are targets for how much
        sells, how fast the site responds and what the evening costs.
      </p>
      <p>
        Bots, refunds and a payment company that stops responding are left out. Once a design meets
        all five targets there’s a second, busier night, and something will stop working in the
        middle of it.
      </p>
    </>
  ),
  facts: (
    <>
      <p>
        Work out how many requests come in when it’s busiest, and how many one server can handle.
      </p>
      <h3>The visitors</h3>
      <ul>
        <li>
          <strong>About 20,000 people</strong> come. Half of them are there in the first minute and
          a half.
        </li>
        <li>
          A visitor opens the seat map, looks at it for 8 to 40 seconds and picks a seat. The front
          rows go first. That’s <strong>two requests</strong>: one for the map, one to claim the
          seat.
        </li>
        <li>
          If someone else has the seat, they look again and pick another, which is{' '}
          <strong>two more requests</strong>. After nine seats they leave.
        </li>
        <li>
          With a seat in hand, people take <strong>1 to 7½ minutes</strong> to pay. That’s one more
          request. One in four never pay.
        </li>
        <li>
          Someone who waits <strong>{timings.patience} seconds</strong> for a response tries again.
          After three failed tries they leave.
        </li>
      </ul>
      <h3>The machines</h3>
      <ul>
        <li>
          A server works on <strong>{requestsPerServer} requests at a time</strong>. Each takes{' '}
          <strong>{timings.serverWork} seconds</strong>, plus the time the database needs.
        </li>
        <li>
          The database takes {timings.readMap} seconds to read the whole map, {timings.readSeat} to
          read one seat and {timings.saveSeat} to save one. The smallest one works on{' '}
          <strong>{databaseQueries.small} of those at a time</strong>.
        </li>
        <li>
          The waiting room is a plain page that shows your place in line. It costs the servers
          nothing. Whoever is let in goes on to the seat map.
        </li>
      </ul>
    </>
  ),
  calls: (
    <>
      <p>The site has three calls:</p>
      <ul>
        <li>
          <strong>See the map</strong> reads every seat, and returns the free ones.
        </li>
        <li>
          <strong>Claim a seat</strong> looks at one seat, and saves who has it and since when.
        </li>
        <li>
          <strong>Pay</strong> saves a ticket for that seat.
        </li>
      </ul>
      <p>
        There are two tables. <strong>Seats</strong> says who holds each seat, and since when.{' '}
        <strong>Tickets</strong> has a row for each one sold.
      </p>
      <p>
        Which of the three calls will be made most? And which of them can never work with
        out-of-date data?
      </p>
    </>
  ),
  firstDesign: (
    <>
      <p>
        The team drew the simplest thing, for a quiet week: one server and a small database. Follow
        one visitor through it, from the map to the ticket. Then change what you want.
      </p>
    </>
  ),
};
