import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countAbove } from '../src/tally.js';

test('the threshold itself is not above', () => assert.equal(countAbove([5, 6, 5, 7, 5], 5), 2));
