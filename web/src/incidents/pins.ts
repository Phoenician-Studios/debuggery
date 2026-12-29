import type { Deploy, EvidenceTable, LogLine, QueryPlan } from '../catalog/incidentRecording.ts';
import { fieldsText } from '../evidence/logLines.ts';
import type { Pin } from './investigation.ts';
import { clockTime } from './moments.ts';

/** What the evidence tabs need to show pins and change them. */
export interface PinBoard {
  isPinned: (pinId: string) => boolean;
  toggle: (pin: Pin) => void;
}

export function logPin(line: LogLine): Pin {
  const text = `${line.message} ${fieldsText(line)}`;
  return { id: `log ${line.at} ${text}`, source: `Log ${clockTime(line.at)}`, text };
}

export function rowPin(table: EvidenceTable, row: EvidenceTable['rows'][number]): Pin {
  const text = row.map(cellText).join(' · ');
  return { id: `row ${table.name} ${text}`, source: `Row in ${table.name}`, text };
}

export function planPin({ name }: QueryPlan): Pin {
  return { id: `plan ${name}`, source: 'Query plan', text: name };
}

export function deployPin({ id, title }: Deploy): Pin {
  return { id: `deploy ${id}`, source: `Deploy ${id}`, text: title };
}

export function cellText(value: EvidenceTable['rows'][number][number]): string {
  return value === null ? 'null' : String(value);
}
