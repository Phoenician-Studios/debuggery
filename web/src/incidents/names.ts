import type {
  Deploy,
  EvidenceTable,
  IncidentRecording,
  LogLine,
} from '../catalog/incidentRecording.ts';
import { fieldsText } from '../evidence/logLines.ts';
import { cellText } from './pins.ts';

type EvidenceSources = Pick<IncidentRecording, 'logs' | 'tables' | 'plans' | 'deploys'>;

/** A stretch of text, and whether it's a name the player can follow. */
export interface TextPart {
  text: string;
  isName: boolean;
}

/** One thing that mentions the followed name, with the moment it belongs to. */
export interface TrailEntry {
  at: string;
  /** `Log`, a table's name, or a deploy. */
  source: string;
  text: string;
}

const longestName = 24;
const startsWithDate = /^\d{4}-\d{2}-\d{2}/;
const moment = /^\d{4}-\d{2}-\d{2}T/;

/**
 * The names worth following: orders, people, folders and so on that turn up in the logs and a
 * table, or in two tables. Plain numbers are left out, because a 5 can mean anything.
 */
export function findNames({ logs, tables }: Pick<EvidenceSources, 'logs' | 'tables'>): string[] {
  const sources = [
    logs.flatMap(({ fields }) => Object.values(fields)),
    ...tables.map(({ rows }) => rows.flat()),
  ].map((values) => values.filter((value) => typeof value === 'string'));
  const candidates = new Set(
    sources.flat().flatMap((value) => value.split(', ').filter(looksLikeName)),
  );
  const searchable = sources.map((values) => [...new Set(values)].join('\n'));
  return [...candidates]
    .filter((name) => searchable.filter((text) => mentions(text, name)).length > 1)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

function looksLikeName(value: string): boolean {
  return (
    value.length <= longestName &&
    /\p{L}/u.test(value) &&
    !startsWithDate.test(value) &&
    !/[{}[\]]/.test(value)
  );
}

/** Whether the text has the name as a word of its own, so `library` isn't in `library-costs`. */
export function mentions(text: string, name: string): boolean {
  return wholeWords([name]).test(text);
}

/** Cuts a text so that every name in it is a part of its own. */
export function splitAtNames(text: string, names: readonly string[]): TextPart[] {
  if (names.length === 0) return [{ text, isName: false }];
  // Splitting on a group keeps what matched, at every odd place.
  return text
    .split(wholeWords(names))
    .map((part, index) => ({ text: part, isName: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}

/** Longer names come first, so `Thu 18:00` isn't cut short by a name that starts the same. */
function wholeWords(names: readonly string[]): RegExp {
  const choices = [...names]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![\\p{L}\\d_-])(${choices.join('|')})(?![\\p{L}\\d_-])`, 'u');
}

export function logMentions(line: LogLine, name: string): boolean {
  return mentions(fieldsText(line), name);
}

export function rowMentions(row: EvidenceTable['rows'][number], name: string): boolean {
  return row.some((value) => typeof value === 'string' && mentions(value, name));
}

export function deployMentions({ title, changes }: Deploy, name: string): boolean {
  return [title, ...changes.flatMap(({ lines }) => lines)].some((text) => mentions(text, name));
}

export function countMentions(
  { logs, tables, plans = [], deploys }: EvidenceSources,
  name: string,
) {
  return {
    logs: logs.filter((line) => logMentions(line, name)).length,
    database:
      tables.flatMap(({ rows }) => rows).filter((row) => rowMentions(row, name)).length +
      plans.filter((plan) => mentions(plan.name, name)).length,
    deploys: deploys.filter((deploy) => deployMentions(deploy, name)).length,
  };
}

/** Everything with a time that mentions the name, oldest first. It says what, never why. */
export function buildTrail({ logs, tables, deploys }: EvidenceSources, name: string): TrailEntry[] {
  // At the same moment a row comes before the log line about it, because the sort keeps this order.
  return [
    ...tables.flatMap((table) =>
      table.rows.filter((row) => rowMentions(row, name)).flatMap((row) => rowEntry(table, row)),
    ),
    ...logs
      .filter((line) => logMentions(line, name))
      .map((line) => ({
        at: line.at,
        source: 'Log',
        text: `${line.message} ${fieldsText(line)}`,
      })),
    ...deploys
      .filter((deploy) => deployMentions(deploy, name))
      .map(({ at, id, title }) => ({ at, source: `Deploy ${id}`, text: title })),
  ].sort((a, b) => a.at.localeCompare(b.at));
}

/** A row belongs to the moment in its first column with a time. Without one, it has no place. */
function rowEntry({ name, columns }: EvidenceTable, row: EvidenceTable['rows'][number]) {
  const timeIndex = row.findIndex((value) => typeof value === 'string' && moment.test(value));
  const at = row[timeIndex];
  if (typeof at !== 'string') return [];
  const text = row
    .flatMap((value, index) => (index === timeIndex ? [] : `${columns[index]}=${cellText(value)}`))
    .join(' · ');
  return [{ at, source: name, text }];
}
