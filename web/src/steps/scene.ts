/** How a box stands out. Each look differs in more than its color. */
export type Look = 'plain' | 'current' | 'changed' | 'faded' | 'empty';

export interface Box {
  /** The same thing keeps its id from step to step, so it can glide to its new place. */
  id: string;
  text: string;
  /** Where its middle is, counted in boxes. Halves are fine. */
  column: number;
  row: number;
  look?: Look;
  /** How many columns it takes up. One, unless its text needs more. */
  span?: number;
}

export interface Link {
  from: string;
  to: string;
  look?: 'plain' | 'current';
  /** Draws an arrowhead, for a link that only goes one way. */
  arrow?: boolean;
}

/** A name that points at a box, such as a variable or a thread. */
export interface Tag {
  id: string;
  text: string;
  at: string;
}

export interface Scene {
  boxes: readonly Box[];
  links?: readonly Link[];
  tags?: readonly Tag[];
}

export interface Step {
  /** One or two plain sentences: what happens here, and why. */
  says: string;
  scene: Scene;
}

export interface Walkthrough {
  title: string;
  steps: readonly Step[];
}

const lookWords: Partial<Record<Look, string>> = {
  current: 'looking at it',
  changed: 'just changed',
  faded: 'out of the running',
};

/** Puts a scene into words, row by row, for a reader who can't see it. */
export function describeScene({ boxes, links = [], tags = [] }: Scene): string {
  const textOf = (id: string) => boxes.find((box) => box.id === id)?.text ?? id;
  const describeBox = ({ id, text, look = 'plain' }: Box) => {
    const targets = links.filter(({ from }) => from === id).map(({ to }) => textOf(to));
    const details = [
      ...tags.filter(({ at }) => at === id).map((tag) => tag.text),
      ...(lookWords[look] ? [lookWords[look]] : []),
      ...(targets.length > 0 ? [`leads to ${targets.join(' and ')}`] : []),
    ];
    const name = text === '' ? 'empty' : text;
    return details.length > 0 ? `${name} (${details.join(', ')})` : name;
  };

  const rows = [...new Set(boxes.map(({ row }) => row))].sort((a, b) => a - b);
  return rows
    .map((row) => {
      const inRow = boxes.filter((box) => box.row === row).sort((a, b) => a.column - b.column);
      return `${inRow.map(describeBox).join(', ')}.`;
    })
    .join(' ');
}
