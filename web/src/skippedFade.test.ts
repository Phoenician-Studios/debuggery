// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { inlineScript } from './test/inlineScript.ts';

/** Whether the browser still reports a promise that was rejected with this. */
function isReported(reason: unknown): boolean {
  const event = Object.assign(new Event('unhandledrejection', { cancelable: true }), { reason });
  return window.dispatchEvent(event);
}

describe('the page’s own script', () => {
  it('keeps quiet about a fade that Chrome gave up on, and about nothing else', () => {
    new Function(inlineScript)();
    const late = 'Transition was aborted because of invalid state. Page already revealed';
    expect(isReported(new DOMException(late, 'InvalidStateError'))).toBe(false);
    expect(isReported(new DOMException('Transition was skipped', 'AbortError'))).toBe(false);

    expect(isReported(new DOMException('The object is closed', 'InvalidStateError'))).toBe(true);
    expect(isReported(new Error(late))).toBe(true);
    expect(isReported(undefined)).toBe(true);
  });
});
