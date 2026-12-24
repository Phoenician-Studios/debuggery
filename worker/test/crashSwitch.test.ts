import { expect, it } from 'vitest';
import { matchRoute } from '../src/routes.ts';

// ADR 0029 is still a proposal. Accepting it turns the switch on and removes this test.
it('has nowhere to send crashes while the switch is off', () => {
  expect(matchRoute('POST', '/api/crashes')).toEqual({ kind: 'unknown' });
});
