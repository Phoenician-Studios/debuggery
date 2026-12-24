export interface RunResult {
  /** True when every test passed. */
  passed: boolean;
  output: string;
}

export interface Runner {
  /** Runs the project's tests. Throws RunnerError when the project doesn't build. */
  run(projectDir: string, env?: Record<string, string>): Promise<RunResult>;
  /** Folders of files copied into the project while it is recorded. */
  supportDirs(projectDir: string): Promise<string[]>;
  /** The recording call that replaces a @probe marker. */
  probeCall(id: string, expression: string): string;
  /**
   * Whether failed test output shows the tests calling something the code doesn't have,
   * rather than getting a wrong answer. Java catches that at compile time (RunnerError);
   * JavaScript only finds out when the call runs.
   */
  failedOnMissingApi(output: string): boolean;
}

export class RunnerError extends Error {}
