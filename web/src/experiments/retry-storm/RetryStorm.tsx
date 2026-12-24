import { useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import { hopsFor, limits, type Hop, type RetrySettings } from './retryStorm.ts';

/** How retries in several services multiply on the way to the database. */
export function RetryStorm() {
  const [settings, setSettings] = useState<RetrySettings>({
    services: 3,
    tries: 3,
    retriers: 'every service',
  });
  const { services, tries, retriers } = settings;
  const change = (changed: Partial<RetrySettings>) => setSettings({ ...settings, ...changed });
  const hops = hopsFor(settings);
  const calls = hops.at(-1)?.calls ?? 0;

  return (
    <ExperimentFrame
      question="Retry storm: how many calls does one visitor cause?"
      about="The database is failing, so every try fails too. Try to get the number down and still have retries."
      result={`${calls === 1 ? '1 call reaches' : `${count(calls)} calls reach`} the database for one visitor.`}
      details={
        hops.length > 1 ? `${hops.map((hop) => hop.tries).join(' × ')} = ${count(calls)}` : ''
      }
      picture={<Hops hops={hops} />}
    >
      <Decision name="Services in a row">
        <NumberField
          label="How many"
          unit="services"
          value={services}
          {...limits.services}
          onChange={(value) => change({ services: value })}
        />
      </Decision>
      <Decision name="Tries">
        <NumberField
          label="Up to"
          unit="tries for each call"
          value={tries}
          {...limits.tries}
          onChange={(value) => change({ tries: value })}
        />
      </Decision>
      <Decision name="Who tries again">
        <Choice
          name="retriers"
          isChosen={retriers === 'every service'}
          onChoose={() => change({ retriers: 'every service' })}
        >
          Every service
        </Choice>
        <Choice
          name="retriers"
          isChosen={retriers === 'last service'}
          onChoose={() => change({ retriers: 'last service' })}
        >
          Only the one that calls the database
        </Choice>
      </Decision>
    </ExperimentFrame>
  );
}

function Hops({ hops }: { hops: readonly Hop[] }) {
  const most = Math.max(...hops.map(({ calls }) => calls));
  return (
    <ol className="hops">
      {hops.map(({ from, to, calls }) => (
        <li key={from}>
          <span>
            {from} calls {to}
          </span>
          <strong>{calls === 1 ? '1 time' : `${count(calls)} times`}</strong>
          <span className="hops__bar" style={{ width: `${(calls / most) * 100}%` }} />
        </li>
      ))}
    </ol>
  );
}

const count = (value: number) => value.toLocaleString('en-US');
