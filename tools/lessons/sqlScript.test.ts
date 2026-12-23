import { describe, expect, it } from 'vitest';
import { formatTable, readSteps } from './sqlScript.ts';

describe('readSteps', () => {
  it('splits statements that span lines', () => {
    expect(readSteps('select 1;\n\nselect\n  2;\n')).toEqual([
      { who: undefined, statement: 'select 1;' },
      { who: undefined, statement: 'select\n  2;' },
    ]);
  });

  it('gives each statement to the connection named above it', () => {
    const steps = readSteps('begin;\n-- Ana:\nselect 1;\nselect 2;\n-- Ben:\nselect 3;');
    expect(steps.map(({ who }) => who)).toEqual([undefined, 'Ana', 'Ana', 'Ben']);
  });

  it('leaves other comments alone', () => {
    const [step] = readSteps('-- Every order; even old ones;\nselect 1;');
    expect(step?.who).toBeUndefined();
    expect(step?.statement).toContain('select 1;');
    expect(readSteps('select 1;\n-- the end')).toHaveLength(1);
  });

  it.each(['select 1', 'select 1\n-- Ana:\nselect 2;'])(
    'refuses a statement without an end: %j',
    (script) => {
      expect(() => readSteps(script)).toThrow(/semicolon|has to end/);
    },
  );
});

describe('formatTable', () => {
  it('lines the columns up and shows a missing value', () => {
    expect(
      formatTable(
        ['id', 'name'],
        [
          ['1', 'Ana'],
          ['12', null],
        ],
      ),
    ).toBe([' id | name', '----+------', ' 1  | Ana', ' 12 | null'].join('\n'));
  });

  it('shows the column names when there are no rows', () => {
    expect(formatTable(['id'], [])).toBe(' id\n----');
  });
});
