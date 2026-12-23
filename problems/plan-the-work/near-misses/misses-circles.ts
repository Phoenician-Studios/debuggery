export interface Task {
  name: string;
  /** Names of the tasks that have to be finished before this one can start. */
  after: readonly string[];
}

export function planOrder(tasks: readonly Task[]): string[] {
  const byName = new Map(tasks.map((task) => [task.name, task]));
  const seen = new Set<string>();
  const order: string[] = [];

  function place(name: string): void {
    if (seen.has(name)) return;
    seen.add(name);
    const task = byName.get(name);
    if (!task) throw new Error(`Nothing on the list is called ${name}`);
    task.after.forEach(place);
    order.push(name);
  }

  for (const { name } of tasks) place(name);
  return order;
}
