import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reset } from '../src/tally.js';

test('reset returns 0', () => assert.equal(reset(), 0));
