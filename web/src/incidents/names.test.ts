import { describe, expect, it } from 'vitest';
import type { Deploy, EvidenceTable, LogLine } from '../catalog/incidentRecording.ts';
import { buildTrail, countMentions, findNames, mentions, splitAtNames } from './names.ts';

const log = (time: string, message: string, fields: LogLine['fields']): LogLine => ({
  at: `2026-11-12T${time}Z`,
  level: 'info',
  message,
  fields,
});

const folders: EvidenceTable = {
  name: 'folders',
  about: '',
  columns: ['name', 'people', 'size'],
  rows: [
    ['library', 'Ana, Devi', 5],
    ['library-costs', 'Ana', 9],
  ],
};
const visits: EvidenceTable = {
  name: 'visits',
  about: '',
  columns: ['id', 'opened_at', 'folder', 'by'],
  rows: [
    ['v-1', '2026-11-12T09:00:00.000Z', 'library', 'Devi'],
    ['v-2', '2026-11-12T08:00:00.000Z', 'library-costs', null],
  ],
};
const deploy: Deploy = {
  id: '7',
  at: '2026-11-12T08:30:00.000Z',
  title: 'Tidy up',
  author: 'Mei',
  changes: [{ path: 'src/folders.ts', lines: ['+// Devi asked for this.'] }],
};
const evidence = {
  logs: [
    log('09:00:00.000', 'folder opened', { folder: 'library', by: 'Devi', size: 5 }),
    log('10:00:00.000', 'signed out', { by: 'Devi', state: 'done' }),
  ],
  tables: [folders, visits],
  deploys: [deploy],
};

describe('findNames', () => {
  it('finds what turns up in more than one place, lists taken apart', () => {
    expect(findNames(evidence)).toEqual(['Devi', 'library', 'library-costs']);
  });

  it('leaves out numbers, dates, data and long text', () => {
    const values = ['12', '2026-11-12', '{"a":1}', 'a sentence that goes on for a while'];
    const table = (name: string) => ({
      name,
      about: '',
      columns: ['value'],
      rows: values.map((v) => [v]),
    });
    expect(findNames({ logs: [], tables: [table('a'), table('b')] })).toEqual([]);
  });

  it('sorts numbered names the way people count', () => {
    const table = (name: string) => ({
      name,
      about: '',
      columns: ['id'],
      rows: [['F-10'], ['F-9']],
    });
    expect(findNames({ logs: [], tables: [table('a'), table('b')] })).toEqual(['F-9', 'F-10']);
  });
});

it('finds a name only as a word of its own', () => {
  expect(mentions('folder=library by=Devi', 'library')).toBe(true);
  expect(mentions('folder=library-costs', 'library')).toBe(false);
  expect(mentions('F-20461', 'F-2046')).toBe(false);
  expect(mentions('axb', 'a.b')).toBe(false);
});

describe('splitAtNames', () => {
  it('cuts out every name, the longest one that fits', () => {
    expect(splitAtNames('Thu 18:00, Ana', ['Thu', 'Thu 18:00', 'Ana'])).toEqual([
      { text: 'Thu 18:00', isName: true },
      { text: ', ', isName: false },
      { text: 'Ana', isName: true },
    ]);
  });

  it('leaves text without names whole', () => {
    expect(splitAtNames('nobody', ['Ana'])).toEqual([{ text: 'nobody', isName: false }]);
    expect(splitAtNames('Ana', [])).toEqual([{ text: 'Ana', isName: false }]);
  });
});

it('counts the lines, rows and deploys with a name', () => {
  expect(countMentions(evidence, 'Devi')).toEqual({ logs: 2, database: 2, deploys: 1 });
  expect(countMentions(evidence, 'library')).toEqual({ logs: 1, database: 2, deploys: 0 });
});

it('counts a query plan with the name as part of the database', () => {
  const plans = [{ name: 'Visits by Devi', about: '', query: 'select 1', text: 'Result' }];
  expect(countMentions({ ...evidence, plans }, 'Devi').database).toBe(3);
});

it('puts everything with a time in order, a row before the log line of the same moment', () => {
  expect(buildTrail(evidence, 'Devi').map(({ source, text }) => `${source}: ${text}`)).toEqual([
    'Deploy 7: Tidy up',
    'visits: id=v-1 · folder=library · by=Devi',
    'Log: folder opened folder=library by=Devi size=5',
    'Log: signed out by=Devi state=done',
  ]);
});
