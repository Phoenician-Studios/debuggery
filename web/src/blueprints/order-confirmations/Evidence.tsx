import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { DatabaseTables } from '../lab/DatabaseTables.tsx';
import { ServerLogs } from '../lab/ServerLogs.tsx';
import type { AfternoonReport } from './report.ts';

type EvidenceKind = 'orders' | 'logs';

/** What the afternoon left behind. */
export function Evidence({ report: { tables, logs } }: { report: AfternoonReport }) {
  const [current, setCurrent] = useState<EvidenceKind>('orders');
  return (
    <Tabs
      label="Evidence"
      current={current}
      onChange={setCurrent}
      tabs={[
        {
          id: 'orders',
          name: 'Orders',
          content: (
            <DatabaseTables
              about="What had become of the orders by the end of the afternoon."
              tables={tables}
            />
          ),
        },
        {
          id: 'logs',
          name: 'Logs',
          content: (
            <ServerLogs
              about="The shop wrote several lines for every order, far too many to show. These are the first few of each kind."
              example="queue"
              logs={logs}
            />
          ),
        },
      ]}
    />
  );
}
