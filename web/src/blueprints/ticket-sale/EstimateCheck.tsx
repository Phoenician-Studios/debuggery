import type { Design } from './design.ts';
import {
  measureLoad,
  sums,
  whyAServerDiffers,
  whyThePeakDiffers,
  type Estimate,
} from './estimate.ts';
import type { Sample } from './simulate.ts';
import { count, percent } from './words.ts';

interface EstimateCheckProps {
  estimate: Estimate;
  design: Design;
  samples: readonly Sample[];
}

/** The player's estimate next to what the evening measured. */
export function EstimateCheck({ estimate, design, samples }: EstimateCheckProps) {
  const measured = measureLoad(samples);
  return (
    <section className="estimate-check" aria-labelledby="estimate-heading">
      <h3 id="estimate-heading">Your estimate and this run</h3>
      <div
        className="estimate-check__scroll"
        role="region"
        aria-label="Estimate and run"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Requests a second</th>
              <th scope="col">You</th>
              <th scope="col">The sum</th>
              <th scope="col">This run</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">At the peak</th>
              <td>{count(estimate.peak)}</td>
              <td>{count(sums.peak)}</td>
              <td>{count(measured.peak)}</td>
            </tr>
            <tr>
              <th scope="row">One server</th>
              <td>{count(estimate.perServer)}</td>
              <td>{count(sums.perServer)}</td>
              <td>
                {count(measured.perServer)}, {percent(measured.busy)} busy
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        {whyThePeakDiffers(measured, design)} {whyAServerDiffers(measured)}
      </p>
    </section>
  );
}
