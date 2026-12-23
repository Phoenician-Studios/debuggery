export interface Task {
  name: string;
  /** Names of the tasks that have to be finished before this one can start. */
  after: readonly string[];
}

export function planOrder(tasks: readonly Task[]): string[] {
  return tasks.toSorted((a, b) => a.after.length - b.after.length).map(({ name }) => name);
}
