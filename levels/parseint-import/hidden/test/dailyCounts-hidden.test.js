import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDailyCounts } from '../src/dailyCounts.js';

test('every day is read in base 10, whatever its position', () => {
  assert.deepEqual(parseDailyCounts('1,2,3,4,5,6,7'), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(parseDailyCounts('100,11,19,8,99,10,64'), [100, 11, 19, 8, 99, 10, 64]);
});

test('counts with a leading zero, as some spreadsheets export them, are still decimal', () => {
  assert.deepEqual(parseDailyCounts('08,09,010,0,07,00,1'), [8, 9, 10, 0, 7, 0, 1]);
});

test('spaces after the commas are ignored', () => {
  assert.deepEqual(parseDailyCounts('5, 6, 7, 8, 9, 10, 11'), [5, 6, 7, 8, 9, 10, 11]);
});
