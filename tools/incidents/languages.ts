import type { FixTest } from '../../web/src/catalog/incidentRecording.ts';
import { exec, type ExecResult } from '../levels/runners/exec.ts';
import { runMavenTests } from '../levels/runners/maven.ts';
import { nodeTestResults, reportingEnv } from './nodeTestResults.ts';
import type { IncidentSpec } from './spec.ts';
import { surefireResults } from './surefire.ts';
import type { TestResult } from './testResult.ts';

/** What recording an incident needs to know about the language its project is written in. */
interface IncidentLanguage {
  /** Has to be set while the tests run, so that `testResults` has something to read. */
  testEnv: (projectDir: string) => Record<string, string>;
  /** What each test said in the last run. */
  testResults: (projectDir: string) => Promise<TestResult[]>;
  isHidden: (test: TestResult) => boolean;
  /** Plays the incident through the project's code, which writes its evidence to the file. */
  playScenario: (projectDir: string, evidenceFile: string) => Promise<ExecResult>;
}

const node = (scenario: string): IncidentLanguage => ({
  testEnv: reportingEnv,
  testResults: nodeTestResults,
  isHidden: ({ file }) => file.includes('.hidden.test.'),
  playScenario: (projectDir, evidenceFile) =>
    exec(process.execPath, [scenario, evidenceFile], { cwd: projectDir }),
});

const java: IncidentLanguage = {
  testEnv: () => ({}),
  testResults: surefireResults,
  isHidden: ({ file }) => file.endsWith('HiddenTest'),
  // Maven only runs classes that are named like a test, unless it's asked for one by its name.
  playScenario: (projectDir, evidenceFile) =>
    runMavenTests(projectDir, {
      args: ['-Dtest=RecordScenario'],
      env: { DEBUGGERY_EVIDENCE_FILE: evidenceFile },
    }),
};

export const incidentLanguages: Record<IncidentSpec['language'], IncidentLanguage> = {
  java,
  javascript: node('scenario/record.js'),
  typescript: node('scenario/record.ts'),
};

/** What each Hidden test said in the last run, failed ones first. */
export async function hiddenTestResults(
  { testResults, isHidden }: IncidentLanguage,
  projectDir: string,
): Promise<FixTest[]> {
  return (await testResults(projectDir))
    .filter(isHidden)
    .map(({ name, passed }) => ({ name, passed }))
    .sort((a, b) => Number(a.passed) - Number(b.passed));
}
