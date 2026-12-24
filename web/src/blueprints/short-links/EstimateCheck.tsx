import { EstimateTable } from '../lab/EstimateTable.tsx';
import { count } from '../lab/format.ts';
import { measureLoad, sums, whyTheyDiffer, type Estimate } from './estimate.ts';
import type { Sample } from './simulate.ts';

interface EstimateCheckProps {
  estimate: Estimate;
  samples: readonly Sample[];
}

/** The player's estimate next to what the morning measured. The codes have a target of their own. */
export function EstimateCheck({ estimate, samples }: EstimateCheckProps) {
  const measured = measureLoad(samples);
  return (
    <EstimateTable
      unit="A second"
      rows={[
        {
          name: 'Requests',
          estimate: count(estimate.clicks),
          sum: count(sums.clicks),
          measured: `${count(measured.requests)} at the peak`,
        },
        {
          name: 'Database reads',
          estimate: count(estimate.reads),
          sum: `${count(sums.reads)} at most`,
          measured: `${count(measured.reads)} at the peak`,
        },
      ]}
      why={whyTheyDiffer(measured).join(' ')}
    />
  );
}
