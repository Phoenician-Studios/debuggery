import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listFiles } from '../files.ts';
import { pythonRunner } from './python.ts';
import { RunnerError } from './types.ts';

async function projectWith(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'debuggery-python-'));
  for (const [name, source] of Object.entries(files)) await writeFile(join(dir, name), source);
  return dir;
}

const testThat = (statement: string) =>
  `import unittest\nfrom lamp import is_on\n\n\nclass LampTest(unittest.TestCase):\n    def test_lamp(self):\n        ${statement}\n`;

describe('pythonRunner.run', () => {
  const lamp = 'def is_on():\n    return True\n';

  it('passes when every test passes, and leaves no extra files', async () => {
    const dir = await projectWith({
      'lamp.py': lamp,
      'test_lamp.py': testThat('self.assertTrue(is_on())'),
    });
    await expect(pythonRunner.run(dir)).resolves.toMatchObject({ passed: true });
    expect(await listFiles(dir)).toEqual(['lamp.py', 'test_lamp.py']);
  });

  it('fails when a test fails', async () => {
    const dir = await projectWith({
      'lamp.py': lamp,
      'test_lamp.py': testThat('self.assertFalse(is_on())'),
    });
    await expect(pythonRunner.run(dir)).resolves.toMatchObject({ passed: false });
  });

  it.each([
    ['code that is not Python', { 'lamp.py': 'def is_on(:', 'test_lamp.py': testThat('pass') }],
    ['a name that is not there', { 'lamp.py': 'x = 1\n', 'test_lamp.py': testThat('pass') }],
    ['no tests', { 'lamp.py': lamp }],
  ])('reports %s as a project that does not load', async (_, files) => {
    const dir = await projectWith(files);
    await expect(pythonRunner.run(dir)).rejects.toThrow(RunnerError);
  });
});

describe('pythonRunner.failedOnMissingApi', () => {
  it.each([
    ["AttributeError: 'Ticket' object has no attribute 'lines'", true],
    ["NameError: name 'is_on' is not defined", true],
    ["TypeError: is_on() got an unexpected keyword argument 'room'", true],
    ['TypeError: is_on() takes 0 positional arguments but 1 was given', true],
    ["TypeError: is_on() missing 1 required positional argument: 'room'", true],
    ['AssertionError: 5 != 6', false],
  ])('%s → %s', (output, expected) => {
    expect(pythonRunner.failedOnMissingApi(output)).toBe(expected);
  });
});
