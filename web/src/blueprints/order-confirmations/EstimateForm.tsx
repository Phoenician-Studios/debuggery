import { useState } from 'react';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { weekday } from './afternoon.ts';
import { EstimateField, EstimateSheet } from '../lab/EstimateField.tsx';
import { verdictOn } from '../lab/estimates.ts';
import { count } from '../lab/format.ts';
import { sums, type Estimate } from './estimate.ts';
import { requestsPerServer, servers, timings } from './timings.ts';

interface EstimateFormProps {
  estimate: Estimate | null;
  onEstimate: (estimate: Estimate) => void;
}

/** The load, worked out by the player. The sums only show once they've tried. */
export function EstimateForm({ estimate, onEstimate }: EstimateFormProps) {
  const [orders, setOrders] = useState(estimate ? String(estimate.orders) : '');
  const [places, setPlaces] = useState(estimate ? String(estimate.places) : '');
  const [workers, setWorkers] = useState(estimate ? String(estimate.workers) : '');

  return (
    <EstimateSheet
      onCheck={() =>
        onEstimate({
          orders: Number(orders),
          places: Number(places),
          workers: Number(workers),
        })
      }
      answer={estimate && <Answer estimate={estimate} />}
    >
      <EstimateField
        label="Orders a second during the day"
        hint="How many orders in a day, over how many busy seconds?"
        value={orders}
        onChange={setOrders}
      />
      <EstimateField
        label={`Checkouts in progress at once, when each waits ${weekday.slowMail.seconds} seconds for the email`}
        hint="How many arrive each second, and how many seconds does each one stay?"
        value={places}
        onChange={setPlaces}
      />
      <EstimateField
        label="Workers busy at once on a normal day, if they make the invoices and send the emails"
        hint="How many jobs arrive each second, and how many seconds does a worker spend on one?"
        value={workers}
        onChange={setWorkers}
      />
    </EstimateSheet>
  );
}

function Answer({ estimate }: { estimate: Estimate }) {
  return (
    <>
      <dt>Orders: you said {count(estimate.orders)} a second</dt>
      <dd>
        {verdictOn(estimate.orders, sums.orders)} {count(sums.ordersADay)} orders ÷{' '}
        {count(sums.busySeconds)} seconds is {sums.orders} a second.
      </dd>
      <dt>Checkouts: you said {count(estimate.places)} at once</dt>
      <dd>
        {verdictOn(estimate.places, sums.places)} {sums.orders} a second × {sums.checkoutSeconds}{' '}
        seconds each is about {sums.places}. This is Little’s law: arrivals a second × seconds each
        one stays. The {servers} servers have {servers} × {requestsPerServer} ={' '}
        {sums.placesThereAre} places.
      </dd>
      <dt>Workers: you said {count(estimate.workers)} busy at once</dt>
      <dd>
        {verdictOn(estimate.workers, sums.workers)} {sums.orders} a second × ({timings.makeInvoice}{' '}
        + {timings.sendEmail}) seconds is {sums.workers}. With exactly that many, a line of jobs
        would never get shorter. The lesson on{' '}
        <a href={lessonHref('math-queues')}>queueing theory</a> explains why.
      </dd>
    </>
  );
}
