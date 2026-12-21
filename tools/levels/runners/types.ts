export interface RunResult {
  /** True when every test passed. */
  passed: boolean;
  output: string;
}

export interface Runner {
  /** Runs the project's tests. Throws RunnerError when the project doesn't build. */
  run(projectDir: string, env?: Record<string, string>): Promise<RunResult>;
  /** Folder of files copied into the project while it is recorded. */
  supportDir: string;
  /** The recording call that replaces a @probe marker. */
  probeCall(id: string, expression: string): string;
}

export class RunnerError extends Error {}
