import { useId, useState } from 'react';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { closeness, highestEstimate, sums, type Closeness, type Estimate } from './estimate.ts';
import { requestsPerServer, timings } from './timings.ts';
import { count } from './words.ts';

interface EstimateFormProps {
  estimate: Estimate | null;
  onEstimate: (estimate: Estimate) => void;
}

/** The load, worked out by the player. The sums only show once they've tried. */
export function EstimateForm({ estimate, onEstimate }: EstimateFormProps) {
  const [peak, setPeak] = useState(estimate ? String(estimate.peak) : '');
  const [perServer, setPerServer] = useState(estimate ? String(estimate.perServer) : '');

  return (
    <form
      className="estimate"
      onSubmit={(event) => {
        event.preventDefault();
        onEstimate({ peak: Number(peak), perServer: Number(perServer) });
      }}
    >
      <h3>Your estimate</h3>
      <p>Work these out before you run anything. It isn’t scored, and you can skip it.</p>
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
      <button type="submit" className="button button--quiet">
        Check my estimate
      </button>
      <div aria-live="polite">{estimate && <Answer estimate={estimate} />}</div>
    </form>
  );
}

interface EstimateFieldProps {
  label: string;
  /** How to think about it, without any numbers. */
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

function EstimateField({ label, hint, value, onChange }: EstimateFieldProps) {
  const id = useId();
  return (
    <div className="estimate__field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        required
        min={1}
        max={highestEstimate}
        step={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <details>
        <summary>How do I work this out?</summary>
        <p>{hint}</p>
      </details>
    </div>
  );
}

const verdicts: Record<Closeness, string> = {
  close: 'Close enough to plan with.',
  'too low': 'That’s less than half of what the sum gives.',
  'too high': 'That’s more than twice what the sum gives.',
};

function Answer({ estimate }: { estimate: Estimate }) {
  const { people, withinSeconds, requestsEach, secondsEach } = sums;
  return (
    <dl className="estimate__answer">
      <dt>Peak load: you said {count(estimate.peak)} a second</dt>
      <dd>
        {verdicts[closeness(estimate.peak, sums.peak)]} {count(people)} people × {requestsEach}{' '}
        requests ÷ {withinSeconds} seconds is about {sums.peak} a second. Some of the second
        requests come a little later, so the sum is slightly high.
      </dd>
      <dt>One server’s throughput: you said {count(estimate.perServer)} a second</dt>
      <dd>
        {verdicts[closeness(estimate.perServer, sums.perServer)]} A request for the map takes{' '}
        {timings.serverWork} + {timings.readMap} = {secondsEach} seconds, and a server works on{' '}
        {requestsPerServer} at a time. {requestsPerServer} ÷ {secondsEach} is {sums.perServer} a
        second. That’s <a href={lessonHref('math-queues')}>Little’s law</a>: throughput is the
        requests in progress divided by the time each one takes.
      </dd>
    </dl>
  );
}
