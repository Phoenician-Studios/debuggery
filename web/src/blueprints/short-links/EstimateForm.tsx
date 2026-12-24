import { useState } from 'react';
import { lessonHref } from '../../practice/practiceRoute.ts';
import { EstimateField, EstimateSheet } from '../lab/EstimateField.tsx';
import { verdictOn } from '../lab/estimates.ts';
import { count } from '../lab/format.ts';
import { shareForCache, sums, type Estimate } from './estimate.ts';
import { databaseQueries, timings } from './timings.ts';

interface EstimateFormProps {
  estimate: Estimate | null;
  onEstimate: (estimate: Estimate) => void;
}

/** The load and the codes, worked out by the player. The sums only show once they've tried. */
export function EstimateForm({ estimate, onEstimate }: EstimateFormProps) {
  const [clicks, setClicks] = useState(estimate ? String(estimate.clicks) : '');
  const [reads, setReads] = useState(estimate ? String(estimate.reads) : '');
  const [taken, setTaken] = useState(estimate ? String(estimate.taken) : '');

  return (
    <EstimateSheet
      onCheck={() =>
        onEstimate({ clicks: Number(clicks), reads: Number(reads), taken: Number(taken) })
      }
      answer={estimate && <Answer estimate={estimate} />}
    >
      <EstimateField
        label="Clicks a second during the day"
        hint="How many clicks in a day, over how many busy seconds?"
        value={clicks}
        onChange={setClicks}
      />
      <EstimateField
        label="Links the database can read in a second"
        hint="How long does one read take, and how many go on at once?"
        value={reads}
        onChange={setReads}
      />
      <EstimateField
        label="Of 100 random codes with 5 characters, how many are taken?"
        hint="Every extra character multiplies the number of codes by 62. How many can you make with 5, and how many of those are in use?"
        value={taken}
        onChange={setTaken}
      />
    </EstimateSheet>
  );
}

function Answer({ estimate }: { estimate: Estimate }) {
  return (
    <>
      <dt>Clicks: you said {count(estimate.clicks)} a second</dt>
      <dd>
        {verdictOn(estimate.clicks, sums.clicks)} {count(sums.clicksADay)} clicks ÷{' '}
        {count(sums.busySeconds)} seconds is about {sums.clicks} a second. New links come in at{' '}
        {count(sums.newLinksADay)} ÷ {count(sums.busySeconds)}, or {sums.newLinks} a second. So
        there are about {Math.round(sums.clicks / sums.newLinks)} reads for every write.
      </dd>
      <dt>The database: you said {count(estimate.reads)} reads a second</dt>
      <dd>
        {verdictOn(estimate.reads, sums.reads)} {databaseQueries} at a time ÷ {timings.readLink}{' '}
        seconds each is {sums.reads} a second. That leaves about {shareForCache} of 100 clicks for a
        cache to answer.
      </dd>
      <dt>Codes: you said {count(estimate.taken)} of 100 are taken</dt>
      <dd>
        {verdictOn(estimate.taken, sums.taken)} 62⁵ is about {count(sums.possibleCodes / 1_000_000)}{' '}
        million codes, and {sums.codesInUse / 1_000_000} million are in use. That’s {sums.taken} of
        100. The lesson on <a href={lessonHref('math-collisions')}>collisions</a> has more on this.
      </dd>
    </>
  );
}
