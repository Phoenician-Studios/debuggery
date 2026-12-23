import { expect, it } from 'vitest';
import { inOrder } from './inOrder.ts';

const items = [{ id: 'cart' }, { id: 'dates' }, { id: 'login' }];

it('puts the items in the order the list gives', () => {
  const sorted = inOrder(items, ['login', 'cart', 'dates'], 'levels');
  expect(sorted.map(({ id }) => id)).toEqual(['login', 'cart', 'dates']);
});

it.each([
  ['leaves one out', ['login', 'cart'], 'levels/order.json: dates is missing'],
  [
    'names one that is gone',
    ['login', 'cart', 'dates', 'search'],
    "levels/order.json: search doesn't exist",
  ],
  [
    'gives one two places',
    ['login', 'cart', 'dates', 'login'],
    'levels/order.json: login is there twice',
  ],
])('refuses a list that %s', (_, order, message) => {
  expect(() => inOrder(items, order, 'levels')).toThrow(message);
});
