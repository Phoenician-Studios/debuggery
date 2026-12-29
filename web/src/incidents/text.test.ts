import { describe, expect, it } from 'vitest';
import type { LogLine } from '../catalog/incidentRecording.ts';
import { fieldsText, filterLogs, isTrouble } from '../evidence/logLines.ts';
import { describeLatest, isRight } from './feedback.ts';
import type { Move } from './investigation.ts';
import { clockTime, dayAndTime, groupByDay, preciseTime, spansYears } from './moments.ts';
import { buildShareText } from './shareText.ts';

const line = (message: string, fields: LogLine['fields']): LogLine => ({
  at: '2026-11-12T18:37:33.640Z',
  level: 'info',
  message,
  fields,
});

describe('log lines', () => {
  const logs = [
    line('order placed', { order: 'F-1' }),
    line('order not paid', { order: 'F-2', reason: 'card declined' }),
  ];

  it('shows fields as name=value, with quotes around values that have spaces', () => {
    expect(logs.map(fieldsText)).toEqual(['order=F-1', 'order=F-2 reason="card declined"']);
  });

  it('keeps the lines with every word, in any case and order', () => {
    expect(filterLogs(logs, ' f-2  PAID ')).toEqual([logs[1]]);
    expect(filterLogs(logs, 'order')).toEqual(logs);
    expect(filterLogs(logs, '')).toEqual(logs);
    expect(filterLogs(logs, 'refund')).toEqual([]);
  });

  it('counts warnings and errors as trouble', () => {
    expect((['info', 'warn', 'error'] as const).map((level) => isTrouble({ level }))).toEqual([
      false,
      true,
      true,
    ]);
  });
});

it('shows times in UTC, wherever the player is', () => {
  const at = '2026-11-12T18:37:33.640Z';
  expect(clockTime(at)).toBe('18:37:33');
  expect(preciseTime(at)).toBe('18:37:33.640');
  expect(dayAndTime(at)).toBe('Thu, Nov 12, 18:37');
});

it('groups moments by their day in UTC', () => {
  const [late, early, next] = ['12T00:00:00Z', '12T23:59:00Z', '13T00:01:00Z'].map((at) => ({
    at: `2026-11-${at}`,
  }));
  expect(groupByDay([late, early, next].filter((moment) => moment !== undefined))).toEqual([
    { day: 'Thu, Nov 12', items: [late, early] },
    { day: 'Fri, Nov 13', items: [next] },
  ]);
  expect(groupByDay([])).toEqual([]);
});

it('adds the year when things span more than one', () => {
  const [last, first] = [{ at: '2025-11-13T09:00:00Z' }, { at: '2026-11-13T09:00:00Z' }];
  expect(groupByDay([last, first]).map(({ day }) => day)).toEqual([
    'Thu, Nov 13, 2025',
    'Fri, Nov 13, 2026',
  ]);
  expect([spansYears([last, first]), spansYears([first, first])]).toEqual([true, false]);
  expect(dayAndTime(first.at, { withYear: true })).toBe('Fri, Nov 13, 2026, 09:00');
});

describe('describeLatest', () => {
  it('says nothing before the first move', () => {
    expect(describeLatest({ moves: [], reply: null })).toBe('');
  });

  it('gives the verdict, the cost and the reply', () => {
    expect(describeLatest({ moves: ['lead'], reply: 'Look again.' })).toBe(
      'Not quite. −5. Look again.',
    );
    expect(describeLatest({ moves: ['lead', 'right-line'], reply: null })).toBe(
      'That’s the cause. Now pick a fix.',
    );
  });
});

it('counts finding the cause and fixing it as right, and nothing else', () => {
  const moves: Move[] = ['hint', 'lead', 'right-line', 'wrong-fix', 'right-fix', 'prevention-weak'];
  expect(moves.filter(isRight)).toEqual(['right-line', 'right-fix']);
  expect(isRight(undefined)).toBe(false);
});

it('shares the path and the score, never the answer', () => {
  const text = buildShareText({
    title: 'A customer gets charged twice',
    url: 'https://example.test/#/incidents/charged-twice',
    score: 90,
    moves: ['hint', 'lead', 'right-line', 'right-fix', 'prevention-helps'],
  });
  expect(text).toBe(
    'Debuggery · Production incident\nA customer gets charged twice\n💡🟧🟩🟩🟨 90/100\nhttps://example.test/#/incidents/charged-twice',
  );
});
