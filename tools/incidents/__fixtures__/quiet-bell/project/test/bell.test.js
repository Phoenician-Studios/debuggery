import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shouldRing } from '../src/bell.js';

test('rings well past the limit', () => assert.equal(shouldRing(9), true));
