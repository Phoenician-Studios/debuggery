import { useEffect, useRef, useState } from 'react';
import type { Project, RunResult } from './project.ts';
import { runProject, type Run } from './runProject.ts';

export type StartRun = (project: Project) => Run;

/** Runs projects one at a time. Starting another, or leaving the page, stops the last one. */
export function useProjectRunner(startRun: StartRun = runProject) {
  const [result, setResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [waitsFor, setWaitsFor] = useState<string>();
  const currentRun = useRef<Run | null>(null);

  useEffect(() => () => currentRun.current?.stop(), []);

  async function run(project: Project): Promise<RunResult> {
    currentRun.current?.stop();
    const next = startRun(project);
    currentRun.current = next;
    setIsRunning(true);
    setWaitsFor(next.waitsFor);
    const finished = await next.result;
    setResult(finished);
    setIsRunning(false);
    return finished;
  }

  function clear() {
    currentRun.current?.stop();
    setResult(null);
    setIsRunning(false);
  }

  return { result, isRunning, waitsFor, run, clear };
}
