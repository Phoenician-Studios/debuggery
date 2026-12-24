/** The name the player follows through the evidence, if any, and the ones they could follow. */
export interface Following {
  names: readonly string[];
  current: string | null;
  /** Starts following a name, or stops if it's the current one. */
  toggle: (name: string) => void;
}
