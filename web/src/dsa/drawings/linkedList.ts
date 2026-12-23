import type { Link, Look, Scene, Tag, Walkthrough } from '../../steps/scene.ts';

const names = ['Ana', 'Bo', 'Cy', 'Di'];
const gapBetween = 1.75;

interface Moment {
  looks?: Partial<Record<string, Look>>;
  tags?: readonly Tag[];
  /** Whether Bo already leads to Di, which leaves Cy out. */
  isUnhooked?: boolean;
}

function sceneAt({ looks = {}, tags = [], isUnhooked = false }: Moment): Scene {
  const links: Link[] = isUnhooked
    ? [
        { from: 'Ana', to: 'Bo', arrow: true },
        { from: 'Bo', to: 'Di', arrow: true, look: 'current' },
        { from: 'Cy', to: 'Di', arrow: true },
      ]
    : names.slice(1).map((to, index) => ({ from: names[index] ?? to, to, arrow: true }));
  return {
    boxes: names.map((name, index) => ({
      id: name,
      text: name,
      column: index * gapBetween,
      row: isUnhooked && name === 'Cy' ? 1 : 0,
      look: looks[name] ?? 'plain',
    })),
    links,
    tags: [{ id: 'head', text: 'head', at: 'Ana' }, ...tags],
  };
}

const node = (at: string): Tag => ({ id: 'node', text: 'node', at });
const previous = (at: string): Tag => ({ id: 'previous', text: 'previous', at });

export const linkedList: Walkthrough = {
  title: 'Take Cy out of the list',
  steps: [
    {
      says: 'Each item only knows the one after it. The list itself only knows the first, called the head.',
      scene: sceneAt({}),
    },
    {
      says: 'To find Cy we have to start at the head. Ana isn’t Cy.',
      scene: sceneAt({ looks: { Ana: 'current' }, tags: [node('Ana')] }),
    },
    {
      says: 'Follow the link. Bo isn’t Cy either. We also remember where we came from.',
      scene: sceneAt({ looks: { Bo: 'current' }, tags: [previous('Ana'), node('Bo')] }),
    },
    {
      says: 'Follow the next link, and there’s Cy. Previous is now Bo.',
      scene: sceneAt({ looks: { Cy: 'current' }, tags: [previous('Bo'), node('Cy')] }),
    },
    {
      says: 'Make Bo lead to Di. That one link is the whole change, and nobody else moves up.',
      scene: sceneAt({ looks: { Bo: 'changed', Cy: 'faded' }, isUnhooked: true }),
    },
    {
      says: 'Cy still leads to Di, but nothing leads to Cy. Going through the list never gets there.',
      scene: sceneAt({ looks: { Cy: 'faded' }, isUnhooked: true }),
    },
  ],
};
