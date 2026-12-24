import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { recordIncident } from './verify.ts';

const fixture = fileURLToPath(new URL('./__fixtures__/quiet-bell/', import.meta.url));

let dirs: string[] = [];
async function copyFixture(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'debuggery-incident-test-'));
  dirs.push(dir);
  await cp(fixture, dir, { recursive: true });
  return dir;
}

async function editSpec(dir: string, edit: (spec: Record<string, unknown>) => void) {
  const file = join(dir, 'incident.json');
  const spec = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>;
  edit(spec);
  await writeFile(file, JSON.stringify(spec));
}

afterEach(async () => {
  await Promise.all(dirs.map((dir) => rm(dir, { recursive: true, force: true })));
  dirs = [];
});

describe('recordIncident', () => {
  it('records what the code did, where the cause is and what each deploy changed', async () => {
    const recording = await recordIncident(fixture);
    expect(recording.fault).toEqual({ file: 'src/bell.js', line: 4 });
    expect(recording.files[0]?.lines[3]).toBe('  return count > limit;');
    expect(recording.leads).toEqual([
      { file: 'src/bell.js', line: 1, reply: 'The limit is what we want.' },
    ]);
    expect(recording.logs[0]?.fields).toEqual({ count: 3, rang: 'false' });
    expect(recording.tables[0]).toMatchObject({ name: 'visits', about: 'Everyone who came in.' });
    expect(recording.deploys[0]?.changes[0]?.lines).toEqual(
      expect.arrayContaining(['-export const limit = 5;', '+export const limit = 3;']),
    );
    expect(recording.fixes.map(({ id, tests }) => [id, tests])).toEqual([
      ['ring-at-limit', [{ name: 'rings at the limit and not before', passed: true }]],
      ['ring-early', [{ name: 'rings at the limit and not before', passed: false }]],
    ]);
    expect(recording.fixDiff[0]?.lines).toContain('+  return count >= limit;');
  });

  it('wants the shipped tests to pass', async () => {
    const dir = await copyFixture();
    await cp(join(dir, 'hidden/test'), join(dir, 'project/test'), { recursive: true });
    await expect(recordIncident(dir)).rejects.toThrow('the shipped tests should pass');
  });

  it('wants the Hidden tests to catch the bug', async () => {
    const dir = await copyFixture();
    await cp(join(dir, 'project/test/bell.test.js'), join(dir, 'hidden/test/bell.hidden.test.js'));
    await expect(recordIncident(dir)).rejects.toThrow(
      /they miss the bug[\s\S]*"ring-early" passes the tests/,
    );
  });

  it('refuses a correct fix that fails', async () => {
    const dir = await copyFixture();
    await cp(join(dir, 'fixes/ring-early'), join(dir, 'fixes/ring-at-limit'), { recursive: true });
    await expect(recordIncident(dir)).rejects.toThrow('"ring-at-limit" fails the tests');
  });

  it('records the lines that count as the cause too, and refuses a lead on one', async () => {
    const dir = await copyFixture();
    const [line] = (await recordIncident(fixture)).files[0]?.lines.slice(2, 3) ?? [];
    if (!line) throw new Error('The fixture needs a line above the faulty one');
    await editSpec(dir, (spec) => (spec.acceptedLines = [line.trim()]));
    expect((await recordIncident(dir)).acceptedLines).toEqual([{ file: 'src/bell.js', line: 3 }]);

    await editSpec(dir, (spec) => {
      spec.leads = [{ file: 'src/bell.js', line: line.trim(), reply: 'No.' }];
    });
    await expect(recordIncident(dir)).rejects.toThrow("a lead can't be the faulty line");
  });

  it('refuses a lead whose line is gone', async () => {
    const dir = await copyFixture();
    await editSpec(dir, (spec) => {
      spec.leads = [{ file: 'src/bell.js', line: 'gone();', reply: 'No.' }];
    });
    await expect(recordIncident(dir)).rejects.toThrow('has it 0 times: gone();');
  });

  it('records a query plan with what incident.json says about it', async () => {
    const dir = await copyFixture();
    const script = join(dir, 'project/scenario/record.js');
    const plan = { name: 'All visits', query: 'select * from visits', text: 'Seq Scan on visits' };
    const source = await readFile(script, 'utf8');
    await writeFile(script, source.replace('tables:', `plans: [${JSON.stringify(plan)}], tables:`));
    await expect(recordIncident(dir)).rejects.toThrow('say what the query plan "All visits" is');

    await editSpec(dir, (spec) => (spec.plans = { 'All visits': 'Every one.' }));
    expect((await recordIncident(dir)).plans).toEqual([{ ...plan, about: 'Every one.' }]);
  });

  it('refuses a table nobody explains and a deploy that changes nothing', async () => {
    const unexplained = await copyFixture();
    await editSpec(unexplained, (spec) => (spec.tables = {}));
    await expect(recordIncident(unexplained)).rejects.toThrow('say what the table "visits" is');

    const unchanged = await copyFixture();
    const { files } = await recordIncident(fixture);
    await writeFile(
      join(unchanged, 'deploys/1/before/src/bell.js'),
      `${files[0]?.lines.join('\n')}\n`,
    );
    await expect(recordIncident(unchanged)).rejects.toThrow("Deploy 1 doesn't change anything");
  });
});
