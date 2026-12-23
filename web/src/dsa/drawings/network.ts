import type { Look, Scene, Tag } from '../../steps/scene.ts';

export interface Place {
  id: string;
  text?: string;
  column: number;
  row: number;
}

export interface Road {
  from: string;
  to: string;
  text?: string;
  arrow?: boolean;
}

export interface Network {
  places: readonly Place[];
  roads: readonly Road[];
}

export interface Highlights {
  looks?: Readonly<Record<string, Look>>;
  /** The roads that stand out, each as "A B". */
  route?: readonly string[];
  tags?: readonly Tag[];
}

export const roadId = ({ from, to }: Road) => `${from} ${to}`;

/** Draws a network with some of its places and roads standing out. */
export function drawNetwork(
  { places, roads }: Network,
  { looks = {}, route = [], tags = [] }: Highlights = {},
): Scene {
  return {
    boxes: places.map(({ id, text = id, column, row }) => ({
      id,
      text,
      column,
      row,
      look: looks[id] ?? 'plain',
    })),
    links: roads.map((road) => ({
      ...road,
      look: route.includes(roadId(road)) ? 'current' : 'plain',
    })),
    tags,
  };
}
