import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';
import type { TestResult } from './testResult.ts';

const reportsDir = join('target', 'surefire-reports');

/** What each test said in the last Maven run, from the XML files it leaves behind. */
export async function surefireResults(projectDir: string): Promise<TestResult[]> {
  const folder = join(projectDir, reportsDir);
  const files = (await readdir(folder)).filter((file) => /^TEST-.*\.xml$/.test(file)).sort();
  const reports = await Promise.all(files.map((file) => readFile(join(folder, file), 'utf8')));
  return reports.flatMap(parseSurefireReport);
}

const parser = new XMLParser({ ignoreAttributes: false, isArray: (name) => name === 'testcase' });

const reportSchema = z.object({
  testsuite: z.object({
    testcase: z
      .array(
        z.looseObject({
          '@_name': z.string(),
          '@_classname': z.string(),
        }),
      )
      .default([]),
  }),
});

export function parseSurefireReport(xml: string): TestResult[] {
  return reportSchema.parse(parser.parse(xml)).testsuite.testcase.map((test) => ({
    name: test['@_name'],
    file: test['@_classname'],
    passed: !('failure' in test) && !('error' in test),
  }));
}
