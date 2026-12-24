import { useMemo, useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { NumberField } from '../../fields/NumberField.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import {
  callSeconds,
  connectionsNeeded,
  holdSeconds,
  limits,
  patienceSeconds,
  playPool,
  type PoolReport,
  type PoolSettings,
} from './connectionPool.ts';
import { Slots } from './Slots.tsx';

/** Why the time that each request holds its connection matters more than the size of the pool. */
export function ConnectionPool() {
  const [settings, setSettings] = useState<PoolSettings>({
    requestsPerSecond: 20,
    poolSize: 10,
    callsInside: true,
  });
  const { requestsPerSecond, poolSize, callsInside } = settings;
  const change = (changed: Partial<PoolSettings>) => setSettings({ ...settings, ...changed });
  const report = useMemo(() => playPool(settings), [settings]);

  return (
    <ExperimentFrame
      question="Connection pool: how many connections do these requests need?"
      about={`Each request runs a query of 0.05 seconds, and also calls a courier company, which takes ${callSeconds} seconds. A request that gets no connection within ${patienceSeconds} seconds fails. Try to get every request through.`}
      result={resultOf(report)}
      details={`Little’s law: ${requestsPerSecond} requests a second × ${holdSeconds(settings)} seconds each = ${decimal(connectionsNeeded(settings))} needed at once on average. The pool has ${poolSize}.`}
      picture={<Slots poolSize={poolSize} report={report} />}
    >
      <Decision name="Requests">
        <NumberField
          label="Arriving"
          unit="a second"
          value={requestsPerSecond}
          {...limits.requestsPerSecond}
          onChange={(value) => change({ requestsPerSecond: value })}
        />
      </Decision>
      <Decision name="Pool size">
        <NumberField
          label="Up to"
          unit="connections"
          value={poolSize}
          {...limits.poolSize}
          onChange={(value) => change({ poolSize: value })}
        />
      </Decision>
      <Decision name="The call to the courier">
        <Choice name="call" isChosen={callsInside} onChoose={() => change({ callsInside: true })}>
          Inside the transaction, so the request holds its connection
        </Choice>
        <Choice name="call" isChosen={!callsInside} onChoose={() => change({ callsInside: false })}>
          Before the transaction
        </Choice>
      </Decision>
    </ExperimentFrame>
  );
}

function resultOf({ requests, failed }: PoolReport): string {
  const all = requests.toLocaleString('en-US');
  if (failed === 0) return `All ${all} requests in a minute got a connection.`;
  return `${failed.toLocaleString('en-US')} of ${all} requests in a minute got no connection.`;
}

const decimal = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
