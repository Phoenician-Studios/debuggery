export interface History<State> {
  current: () => State;
  /** Adds a new state after the current one. */
  change: (state: State) => void;
  /** Goes one step back, if there is one. */
  undo: () => void;
  /** Goes one step forward again, if there is one. */
  redo: () => void;
}

export function createHistory<State>(first: State, limit: number): History<State> {
  let now = first;
  const past: State[] = [];
  let future: State[] = [];

  return {
    current: () => now,
    change(state) {
      past.push(now);
      if (past.length > limit) past.shift();
      now = state;
      future = [];
    },
    undo() {
      if (past.length === 0) return;
      future.push(now);
      now = past.pop() as State;
    },
    redo() {
      if (future.length === 0) return;
      past.push(now);
      now = future.pop() as State;
    },
  };
}
