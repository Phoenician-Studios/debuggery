import { EstimateTable } from '../lab/EstimateTable.tsx';
import { count, percent } from '../lab/format.ts';
import type { Design } from './design.ts';
import {
  measureLoad,
  sums,
  whyAServerDiffers,
  whyThePeakDiffers,
  type Estimate,
} from './estimate.ts';
import type { Sample } from './simulate.ts';

interface EstimateCheckProps {
  estimate: Estimate;
  design: Design;
  samples: readonly Sample[];
}

/** The player's estimate next to what the evening measured. */
export function EstimateCheck({ estimate, design, samples }: EstimateCheckProps) {
  const measured = measureLoad(samples);
  return (
    <EstimateTable
      unit="Requests a second"
      rows={[
        {
          name: 'At the peak',
          estimate: count(estimate.peak),
          sum: count(sums.peak),
          measured: count(measured.peak),
        },
        {
          name: 'One server',
          estimate: count(estimate.perServer),
          sum: count(sums.perServer),
          measured: `${count(measured.perServer)}, ${percent(measured.busy)} busy`,
        },
      ]}
      why={[whyThePeakDiffers(measured, design), whyAServerDiffers(measured)]
        .filter((reason) => reason !== null)
        .join(' ')}
    />
  );
}
