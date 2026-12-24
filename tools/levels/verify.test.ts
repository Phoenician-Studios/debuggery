import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { verifyLevel } from './verify.ts';

const fixture = fileURLToPath(new URL('./__fixtures__/sum/', import.meta.url));
const right = `export function sum(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) total += numbers[i];
  return total;
}
`;

let dirs: string[] = [];
async function copyFixture() {
  const dir = await mkdtemp(join(tmpdir(), 'debuggery-test-'));
  dirs.push(dir);
  await cp(fixture, dir, { recursive: true });
  return dir;
}

afterEach(async () => {
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })));
  dirs = [];
});

describe('verifyLevel (JavaScript)', () => {
  it('records the shown code, the Fault and every Hit', async () => {
    const recording = await verifyLevel(fixture);
    expect(recording.files[0]?.lines).not.toContain(expect.stringContaining('@'));
    expect(recording.fault).toEqual({ file: 'src/sum.js', line: 3 });
    expect(recording.probes).toEqual([
      {
        id: 'running',
        label: 'total so far',
        file: 'src/sum.js',
        line: 4,
        hits: [
          { step: 1, value: '0' },
          { step: 2, value: '2' },
        ],
      },
    ]);
  });

  it("fails when the bug doesn't reproduce", async () => {
    const dir = await copyFixture();
    const fixed = right.replace(
      'return total;',
      '// @probe t "total": total\n  return total; // @fault',
    );
    await writeFile(join(dir, 'project/src/sum.js'), fixed);
    await expect(verifyLevel(dir)).rejects.toThrow(/the bug doesn't reproduce/);
  });

  it('fails when a wrong Fix option passes', async () => {
    const dir = await copyFixture();
    await writeFile(join(dir, 'fixes/wrong/src/sum.js'), right);
    await expect(verifyLevel(dir)).rejects.toThrow(/"wrong" passes the tests/);
  });

  it('records where a lead is, and refuses one whose line is gone', async () => {
    const dir = await copyFixture();
    const file = join(dir, 'level.json');
    const spec: object = JSON.parse(await readFile(file, 'utf8')) as object;
    const withLead = (line: string) =>
      writeFile(
        file,
        JSON.stringify({
          ...spec,
          leads: [{ file: 'src/sum.js', line, reply: 'It starts at 0.' }],
        }),
      );
    await withLead('let total = 0;');
    expect((await verifyLevel(dir)).leads).toEqual([
      { file: 'src/sum.js', line: 2, reply: 'It starts at 0.' },
    ]);
    await withLead('gone();');
    await expect(verifyLevel(dir)).rejects.toThrow('has it 0 times: gone();');
  });

  it.each([
    ['has no Concept', []],
    ["names a Concept that doesn't exist", ['juggling']],
  ])('fails when a Level %s', async (_, concepts) => {
    const dir = await copyFixture();
    const file = join(dir, 'level.json');
    const spec: object = JSON.parse(await readFile(file, 'utf8')) as object;
    await writeFile(file, JSON.stringify({ ...spec, concepts }));
    await expect(verifyLevel(dir)).rejects.toThrow('concepts');
  });

  it('runs the Hidden tests against each fix', async () => {
    const dir = await copyFixture();
    // Passes the Visible test, but breaks the Hidden one (empty list).
    await writeFile(
      join(dir, 'fixes/right/src/sum.js'),
      'export function sum(n) { return n.length ? n.reduce((a, b) => a + b) : NaN; }\n',
    );
    await expect(verifyLevel(dir)).rejects.toThrow(/correct Fix option "right" fails/);
  });
});
