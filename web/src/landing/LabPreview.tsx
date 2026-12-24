import { ticketSale } from '../blueprints/catalog.ts';
import { blueprintHref } from '../practice/practiceRoute.ts';
import { oneServer, seats, twelveServers, type TicketRun } from './ticketRuns.ts';

const seatsInARow = 60;
const rows = seats / seatsInARow;

/** Two evenings of the ticket sale, side by side. The expensive one does worse. */
export function LabPreview() {
  return (
    <section className="preview preview--lab" aria-labelledby="lab-heading">
      <div className="preview__text">
        <h2 id="lab-heading">12 times the servers. Half the tickets sold.</h2>
        <p>
          20,000 people want 1,500 seats. Both designs face the same simulated crowd, and both fail.
          Change the design, run the evening again and find one that holds.
        </p>
        <p className="preview__facts">
          <span>About {ticketSale.minutes} minutes</span>
        </p>
        <a className="button" href={blueprintHref(ticketSale.id)}>
          Open the lab →
        </a>
      </div>
      <div className="preview__panel preview__runs">
        <Run {...oneServer} />
        <Run {...twelveServers} />
      </div>
    </section>
  );
}

function Run({ servers, dollars, ticketsSold, poorShare }: TicketRun) {
  return (
    <figure>
      <figcaption>
        <strong>{servers === 1 ? '1 server' : `${servers} servers`}</strong>{' '}
        <span>${dollars} for the evening</span>
      </figcaption>
      <SeatsSold count={ticketsSold} />
      <p>
        <strong>{ticketsSold}</strong> of {seats.toLocaleString('en')} seats sold
      </p>
      <p>{Math.round(poorShare * 100)}% of requests slow or failed</p>
    </figure>
  );
}

/** A dot for every seat in the hall, lit when it's sold. */
function SeatsSold({ count }: { count: number }) {
  const fullRows = Math.floor(count / seatsInARow);
  const rest = count % seatsInARow;
  return (
    <svg className="seats-sold" viewBox={`0 0 ${seatsInARow} ${rows}`} aria-hidden="true">
      <mask id={`seats-${count}`}>
        <rect width="100%" height="100%" fill="url(#seat)" />
      </mask>
      <pattern id="seat" width="1" height="1" patternUnits="userSpaceOnUse">
        <circle cx="0.5" cy="0.5" r="0.34" fill="#fff" />
      </pattern>
      <g mask={`url(#seats-${count})`}>
        <rect className="seats-sold__free" width="100%" height="100%" />
        <rect className="seats-sold__sold" width="100%" height={fullRows} />
        <rect className="seats-sold__sold" y={fullRows} width={rest} height="1" />
      </g>
    </svg>
  );
}
