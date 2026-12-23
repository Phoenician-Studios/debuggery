export interface Task {
  name: string;
  /** Names of the tasks that have to be finished before this one can start. */
  after: readonly string[];
}

export function planOrder(tasks: readonly Task[]): string[] {
  const byName = new Map(tasks.map((task) => [task.name, task]));
  const stage = new Map<string, 'placing' | 'placed'>();
  const order: string[] = [];

  function place(name: string): void {
    if (stage.get(name) === 'placed') return;
    if (stage.get(name) === 'placing') throw new Error(`${name} ends up waiting for itself`);
    const task = byName.get(name);
    if (!task) throw new Error(`Nothing on the list is called ${name}`);

    stage.set(name, 'placing');
    task.after.forEach(place);
    stage.set(name, 'placed');
    order.push(name);
  }

  for (const { name } of tasks) place(name);
  return order;
}
