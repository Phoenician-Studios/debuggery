import type { FixTest } from '../../web/src/incidents/recording.ts';

export interface TestResult extends FixTest {
  /** The file or the class the test is in. */
  file: string;
}
