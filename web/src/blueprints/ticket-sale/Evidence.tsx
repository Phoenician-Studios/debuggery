import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { CustomerStories } from './CustomerStories.tsx';
import { DatabaseTables } from './DatabaseTables.tsx';
import type { EveningReport } from './report.ts';
import { ServerLogs } from './ServerLogs.tsx';

type EvidenceKind = 'customers' | 'database' | 'logs';

/** What the evening left behind. */
export function Evidence({ stories, tables, logs }: EveningReport) {
  const [current, setCurrent] = useState<EvidenceKind>('customers');
  return (
    <Tabs
      label="Evidence"
      current={current}
      onChange={setCurrent}
      tabs={[
        { id: 'customers', name: 'Customers', content: <CustomerStories stories={stories} /> },
        { id: 'database', name: 'Database', content: <DatabaseTables tables={tables} /> },
        { id: 'logs', name: 'Logs', content: <ServerLogs logs={logs} /> },
      ]}
    />
  );
}
