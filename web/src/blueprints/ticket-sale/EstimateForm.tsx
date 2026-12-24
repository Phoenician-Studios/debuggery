import { useState } from 'react';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { EstimateField, EstimateSheet } from '../lab/EstimateField.tsx';
import { verdictOn } from '../lab/estimates.ts';
import { count } from '../lab/format.ts';
import { sums, type Estimate } from './estimate.ts';
import { requestsPerServer, timings } from './timings.ts';

interface EstimateFormProps {
  estimate: Estimate | null;
  onEstimate: (estimate: Estimate) => void;
}

/** The load, worked out by the player. The sums only show once they've tried. */
export function EstimateForm({ estimate, onEstimate }: EstimateFormProps) {
  const [peak, setPeak] = useState(estimate ? String(estimate.peak) : '');
  const [perServer, setPerServer] = useState(estimate ? String(estimate.perServer) : '');

  return (
    <EstimateSheet
      onCheck={() => onEstimate({ peak: Number(peak), perServer: Number(perServer) })}
      answer={estimate && <Answer estimate={estimate} />}
    >
      <EstimateField
        label="Requests a second in the first minute and a half"
        hint="How many people, how many requests each, over how many seconds?"
        value={peak}
        onChange={setPeak}
      />
      <EstimateField
        label="Map requests a second one server can answer, if the database keeps up"
        hint="How long does one request take, and how many can a server work on at once?"
        value={perServer}
        onChange={setPerServer}
      />
    </EstimateSheet>
  );
}

function Answer({ estimate }: { estimate: Estimate }) {
  const { people, withinSeconds, requestsEach, secondsEach } = sums;
  return (
    <>
      <dt>Peak load: you said {count(estimate.peak)} a second</dt>
      <dd>
        {verdictOn(estimate.peak, sums.peak)} {count(people)} people × {requestsEach} requests ÷{' '}
        {withinSeconds} seconds is about {sums.peak} a second. Some of the second requests come a
        little later, so the sum is slightly high.
      </dd>
      <dt>One server’s throughput: you said {count(estimate.perServer)} a second</dt>
      <dd>
        {verdictOn(estimate.perServer, sums.perServer)} A request for the map takes{' '}
        {timings.serverWork} + {timings.readMap} = {secondsEach} seconds, and a server works on{' '}
        {requestsPerServer} at a time. {requestsPerServer} ÷ {secondsEach} is {sums.perServer} a
        second. That’s <a href={lessonHref('math-queues')}>Little’s law</a>: throughput is the
        requests in progress divided by the time each one takes.
      </dd>
    </>
  );
}
