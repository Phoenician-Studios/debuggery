import type { Highlights, Network } from './network.ts';
import { drawNetwork } from './network.ts';
import type { Tag, Walkthrough } from '../../steps/scene.ts';

/** Each place is named after the letters that lead to it. */
const letters: Network = {
  places: [
    { id: 'c', text: 'c', column: 0, row: 1 },
    { id: 'ca', text: 'a', column: 1.6, row: 1 },
    { id: 'car', text: 'r', column: 3.2, row: 0.5 },
    { id: 'cat', text: 't', column: 3.2, row: 1.5 },
    { id: 'card', text: 'd', column: 4.8, row: 0 },
    { id: 'care', text: 'e', column: 4.8, row: 1 },
  ],
  roads: [
    { from: 'c', to: 'ca' },
    { from: 'ca', to: 'car' },
    { from: 'ca', to: 'cat' },
    { from: 'car', to: 'card' },
    { from: 'car', to: 'care' },
  ],
};
const wordEnds: Tag[] = ['car', 'cat', 'card', 'care'].map((word) => ({
  id: `${word} ends`,
  text: 'word',
  at: word,
}));

const draw = (highlights: Highlights) => drawNetwork(letters, { ...highlights, tags: wordEnds });

export const trie: Walkthrough = {
  title: 'Find the words that start with car',
  steps: [
    {
      says: 'This trie holds car, card, care and cat. Every box adds one letter, and “word” marks where one ends.',
      scene: draw({}),
    },
    { says: 'Start with the first letter, c.', scene: draw({ looks: { c: 'current' } }) },
    { says: 'Go on to a.', scene: draw({ looks: { ca: 'current' }, route: ['c ca'] }) },
    {
      says: 'Then r. We never go to t, so cat is already ruled out.',
      scene: draw({ looks: { car: 'current', cat: 'faded' }, route: ['c ca', 'ca car'] }),
    },
    {
      says: 'There’s a mark here, so car is a word itself. Without the mark, we’d only know that longer words start this way.',
      scene: draw({ looks: { car: 'changed', cat: 'faded' }, route: ['c ca', 'ca car'] }),
    },
    {
      says: 'Everything after this point starts with car too: card and care.',
      scene: draw({
        looks: { car: 'changed', card: 'changed', care: 'changed', cat: 'faded' },
        route: ['c ca', 'ca car', 'car card', 'car care'],
      }),
    },
  ],
};
