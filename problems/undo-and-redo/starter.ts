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
  throw new Error('Not written yet');
}
