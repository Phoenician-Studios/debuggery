import { expect, it } from 'vitest';
import { placeIn, type ListedItem } from './itemList.ts';

const item = (id: string): ListedItem => ({ id, title: id, difficulty: 'easy' });
const [first, second, third] = [item('first'), item('second'), item('third')];
const items = [first, second, third];

it('finds the items on both sides', () => {
  expect(placeIn(items, 'second')).toEqual({ number: 2, previous: first, next: third });
});

it('has nothing before the first item or after the last', () => {
  expect(placeIn(items, 'first')).toEqual({ number: 1, previous: undefined, next: second });
  expect(placeIn(items, 'third')).toEqual({ number: 3, previous: second, next: undefined });
  expect(placeIn([first], 'first')).toEqual({ number: 1, previous: undefined, next: undefined });
});

it('says so when the item isn’t in the list', () => {
  expect(placeIn(items, 'elsewhere')).toBeNull();
  expect(placeIn([], 'first')).toBeNull();
});
