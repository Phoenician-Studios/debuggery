export interface Task {
  name: string;
  /** Names of the tasks that have to be finished before this one can start. */
  after: readonly string[];
}

export function planOrder(tasks: readonly Task[]): string[] {
  throw new Error('Not written yet');
}
