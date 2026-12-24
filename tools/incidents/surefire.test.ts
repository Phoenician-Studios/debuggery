import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { hiddenTestResults, incidentLanguages } from './languages.ts';
import { parseSurefireReport } from './surefire.ts';

const report = (className: string, tests: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
  <testsuite name="${className}" tests="3">
    <properties><property name="java.version" value="21"/></properties>
    ${tests}
  </testsuite>`;

const passed = (name: string, className = 'com.example.Bell') =>
  `<testcase name="${name}" classname="${className}" time="0.1"/>`;
const failed = (name: string, how: string, className = 'com.example.Bell') =>
  `<testcase name="${name}" classname="${className}"><${how} message="no"/></testcase>`;

let dir: string | undefined;
afterEach(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
});

it('reads what each test said', () => {
  const tests = [
    passed('it&apos;s quiet at first'),
    failed('rings', 'failure'),
    failed('stops', 'error'),
  ];
  expect(parseSurefireReport(report('Bell', tests.join('')))).toEqual([
    { name: "it's quiet at first", file: 'com.example.Bell', passed: true },
    { name: 'rings', file: 'com.example.Bell', passed: false },
    { name: 'stops', file: 'com.example.Bell', passed: false },
  ]);
});

it('gives only the Hidden tests, failed ones first', async () => {
  dir = await mkdtemp(join(tmpdir(), 'debuggery-surefire-'));
  const reports = join(dir, 'target', 'surefire-reports');
  await mkdir(reports, { recursive: true });
  const hidden = 'com.example.BellHiddenTest';
  await writeFile(join(reports, 'TEST-Bell.xml'), report('Bell', passed('opens')));
  await writeFile(
    join(reports, 'TEST-Hidden.xml'),
    report(hidden, passed('rings', hidden) + failed('stops', 'failure', hidden)),
  );
  await writeFile(join(reports, 'Bell.txt'), 'Tests run: 1');
  expect(await hiddenTestResults(incidentLanguages.java, dir)).toEqual([
    { name: 'stops', passed: false },
    { name: 'rings', passed: true },
  ]);
});
