import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countAbove } from '../src/tally.js';

test('counts big numbers', () => assert.equal(countAbove([1, 9, 10], 5), 2));
