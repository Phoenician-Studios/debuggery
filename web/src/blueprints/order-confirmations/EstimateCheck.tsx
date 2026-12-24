import { EstimateTable } from '../lab/EstimateTable.tsx';
import { count } from '../lab/format.ts';
import type { Design } from './design.ts';
import { measureLoad, sums, whyTheyDiffer, type Estimate } from './estimate.ts';
import type { Sample } from './simulate.ts';

interface EstimateCheckProps {
  estimate: Estimate;
  design: Design;
  samples: readonly Sample[];
}

/** The player's estimate next to what the afternoon measured. */
export function EstimateCheck({ estimate, design, samples }: EstimateCheckProps) {
  const measured = measureLoad(samples, design);
  return (
    <EstimateTable
      unit="At the peak"
      rows={[
        {
          name: 'Orders a second',
          estimate: count(estimate.orders),
          sum: count(sums.orders),
          measured: count(measured.orders),
        },
        {
          name: 'Places on the servers',
          estimate: count(estimate.places),
          sum: `${count(sums.places)} if checkouts wait`,
          measured: `${count(measured.places)} of ${sums.placesThereAre}`,
        },
        {
          name: 'Workers busy',
          estimate: count(estimate.workers),
          sum: `${count(sums.workers)} on average`,
          measured: `${count(measured.workers)} of ${design.workers}`,
        },
      ]}
      why={whyTheyDiffer(design, measured).join(' ')}
    />
  );
}
