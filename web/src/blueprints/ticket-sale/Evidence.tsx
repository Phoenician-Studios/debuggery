import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { CustomerStories } from './CustomerStories.tsx';
import { DatabaseTables } from '../lab/DatabaseTables.tsx';
import { ServerLogs } from '../lab/ServerLogs.tsx';
import type { EveningReport } from './report.ts';

type EvidenceKind = 'customers' | 'database' | 'logs';

/** What the evening left behind. */
export function Evidence({ report }: { report: EveningReport }) {
  const { stories, tables, logs } = report;
  const [current, setCurrent] = useState<EvidenceKind>('customers');
  return (
    <Tabs
      label="Evidence"
      current={current}
      onChange={setCurrent}
      tabs={[
        { id: 'customers', name: 'Customers', content: <CustomerStories stories={stories} /> },
        {
          id: 'database',
          name: 'Database',
          content: (
            <DatabaseTables
              about="What was saved by the end of the evening. Seat 3-14 is the 14th seat in row 3."
              tables={tables}
            />
          ),
        },
        {
          id: 'logs',
          name: 'Logs',
          content: (
            <ServerLogs
              about="The servers wrote a line for everything they did, far too many to show. These are the first few of each kind, and every line about the people under Customers."
              example="customer=12"
              logs={logs}
            />
          ),
        },
      ]}
    />
  );
}
