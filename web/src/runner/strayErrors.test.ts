import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { watchStrayErrors } from './strayErrors.ts';

/** Reports lost rejections the way a browser does: in order, and later than the next timer. */
function browserScope() {
  const scope = new EventTarget();
  const report = (reason: unknown, promise: Promise<unknown>) =>
    setTimeout(
      () =>
        scope.dispatchEvent(
          Object.assign(new Event('unhandledrejection', { cancelable: true }), { reason, promise }),
        ),
      10,
    );
  return { scope, report };
}

const { scope, report } = browserScope();
beforeEach(() => void process.on('unhandledRejection', report));
afterEach(() => void process.off('unhandledRejection', report));

it('has passed on every lost rejection by the time it says it caught up', async () => {
  const listener = vi.fn();
  const strayErrors = watchStrayErrors(scope);
  strayErrors.listen(listener);
  const lost = new Error('Lost');
  void Promise.reject(lost);
  await strayErrors.caughtUp();
  expect(listener.mock.calls).toEqual([[lost]]);
});

it('passes on errors thrown outside a promise', () => {
  const listener = vi.fn();
  const errors = new EventTarget();
  watchStrayErrors(errors).listen(listener);
  const thrown = new Error('Thrown');
  const event = Object.assign(new Event('error', { cancelable: true }), { error: thrown });
  errors.dispatchEvent(event);
  expect(listener).toHaveBeenCalledWith(thrown);
  expect(event.defaultPrevented).toBe(true);
});
