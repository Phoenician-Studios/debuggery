import { useState } from 'react';
import { Tabs } from '../../evidence/Tabs.tsx';
import { DatabaseTables } from '../lab/DatabaseTables.tsx';
import { ServerLogs } from '../lab/ServerLogs.tsx';
import type { MorningReport } from './report.ts';

type EvidenceKind = 'links' | 'logs';

/** What the morning left behind. */
export function Evidence({ report: { tables, logs } }: { report: MorningReport }) {
  const [current, setCurrent] = useState<EvidenceKind>('links');
  return (
    <Tabs
      label="Evidence"
      current={current}
      onChange={setCurrent}
      tabs={[
        {
          id: 'links',
          name: 'Links',
          content: (
            <DatabaseTables
              about="What was known about the links by the end of the morning."
              tables={tables}
            />
          ),
        },
        {
          id: 'logs',
          name: 'Logs',
          content: (
            <ServerLogs
              about="The servers wrote a line for every click, far too many to show. These are the first few of each kind."
              example="in use"
              logs={logs}
            />
          ),
        },
      ]}
    />
  );
}
