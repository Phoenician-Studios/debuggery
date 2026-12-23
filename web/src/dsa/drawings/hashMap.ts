import type { Look, Scene, Walkthrough } from '../../steps/scene.ts';

const slotCount = 4;
const slotGap = 1.4;

/** The same sum as in the page's builds. */
function hash(key: string): number {
  let result = 0;
  for (const letter of key) result = (Math.imul(result, 31) + letter.charCodeAt(0)) >>> 0;
  return result;
}

const slotOf = (key: string) => hash(key) % slotCount;

/** The map after adding these keys in turn. */
function sceneWith(
  keys: readonly string[],
  looks: Partial<Record<string, Look>> = {},
  found?: string,
): Scene {
  const slots = Array.from({ length: slotCount }, (_, slot) => ({
    id: `slot ${slot}`,
    text: `${slot}`,
    column: slot * slotGap,
    row: 0,
    look: looks[`slot ${slot}`] ?? 'plain',
  }));
  const chains = slots.map((_, slot) => keys.filter((key) => slotOf(key) === slot));
  return {
    boxes: [
      ...slots,
      ...chains.flatMap((chain, slot) =>
        chain.map((key, position) => ({
          id: key,
          text: key,
          column: slot * slotGap,
          row: position + 1,
          look: looks[key] ?? 'plain',
        })),
      ),
    ],
    links: chains.flatMap((chain, slot) =>
      chain.map((key, position) => ({ from: chain[position - 1] ?? `slot ${slot}`, to: key })),
    ),
    tags: found === undefined ? [] : [{ id: 'found', text: 'found it', at: found }],
  };
}

const slotLook = (key: string, look: Look) => ({ [`slot ${slotOf(key)}`]: look });

export const hashMap: Walkthrough = {
  title: 'Two keys, one slot',
  steps: [
    { says: 'A hash map with four empty slots. We want to add tea.', scene: sceneWith([]) },
    {
      says: `Turn the key into a number, its hash. For tea that’s ${hash('tea')}. Divide by the four slots and the remainder is ${slotOf('tea')}, so tea belongs in slot ${slotOf('tea')}.`,
      scene: sceneWith([], slotLook('tea', 'current')),
    },
    { says: 'Put it there.', scene: sceneWith(['tea'], { tea: 'changed' }) },
    {
      says: `The hash of milk leads to slot ${slotOf('milk')}. Nothing else is in the way.`,
      scene: sceneWith(['tea', 'milk'], { milk: 'changed' }),
    },
    {
      says: `The hash of eat is ${hash('eat')}, and that leads to slot ${slotOf('eat')} as well. It’s called a collision. Here the slot keeps both, one after the other.`,
      scene: sceneWith(['tea', 'milk', 'eat'], { eat: 'changed' }),
    },
    {
      says: `Now look up eat. Do the same sum again, and it leads straight to slot ${slotOf('eat')}.`,
      scene: sceneWith(['tea', 'milk', 'eat'], slotLook('eat', 'current')),
    },
    {
      says: 'The first key in the slot is tea, so keep going.',
      scene: sceneWith(['tea', 'milk', 'eat'], { tea: 'current' }),
    },
    {
      says: 'The second is eat. We never looked at milk, or at any other slot.',
      scene: sceneWith(['tea', 'milk', 'eat'], { eat: 'current' }, 'eat'),
    },
  ],
};
