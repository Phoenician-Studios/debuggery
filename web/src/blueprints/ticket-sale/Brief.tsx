import { databaseQueries } from './design.ts';
import { requestsPerServer, timings } from './timings.ts';
import { hallSize } from './words.ts';

/** Everything someone needs to work out a design on paper before running it. */
export function Brief() {
  return (
    <section className="blueprint__brief prose" aria-labelledby="brief-heading">
      <h2 id="brief-heading">What you’re up against</h2>
      <p>
        The Paper Lanterns are playing one night, in a hall with {hallSize} seats. When a show like
        this last went on sale, the site stopped answering, and two people were sold the same seat.
      </p>
      <p>
        Below is the design the team built for quiet weeks. Run an evening against it, see what
        breaks, and change it until it meets all five targets. Then comes a busier night, and
        something will stop working in the middle of it.
      </p>
      <details>
        <summary>The numbers you can plan with</summary>
        <h3>The visitors</h3>
        <ul>
          <li>About 20,000 people come. Half of them are there in the first minute and a half.</li>
          <li>
            A visitor opens the seat map, looks at it for 8 to 40 seconds and picks a seat. The
            front rows go first. That’s two requests: one for the map, one to claim the seat.
          </li>
          <li>
            If someone else has the seat, they look again and pick another, which is two more
            requests. After nine seats they leave.
          </li>
          <li>
            With a seat in hand, people take 1 to 7½ minutes to pay. That’s one more request. One in
            four never pay.
          </li>
          <li>
            Someone who waits {timings.patience} seconds for an answer tries again. After three
            failed tries they leave.
          </li>
        </ul>
        <h3>The machines</h3>
        <ul>
          <li>
            A server works on {requestsPerServer} requests at a time. Each takes{' '}
            {timings.serverWork} seconds, plus the time the database needs.
          </li>
          <li>
            The database takes {timings.readMap} seconds to read the whole map, {timings.readSeat}{' '}
            to read one seat and {timings.saveSeat} to save one. The smallest one works on{' '}
            {databaseQueries.small} of those at a time.
          </li>
          <li>
            The waiting room is a plain page that shows your place in line. It costs the servers
            nothing. Whoever is let in goes on to the seat map.
          </li>
        </ul>
        <p>
          To start, work out the busiest minute. 10,000 people in 90 seconds is about 110 a second.
          How many requests is that, and how many can one server answer?
        </p>
      </details>
    </section>
  );
}
