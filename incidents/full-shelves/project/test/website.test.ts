import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stockText } from '../src/website.ts';

test('the website says when a tea is running out', () => {
  assert.equal(stockText(40), 'In stock');
  assert.equal(stockText(9), 'Only 9 left');
  assert.equal(stockText(0), 'Sold out');
});
