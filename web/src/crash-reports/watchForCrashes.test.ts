// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { crashSchema, type Crash } from '../../../shared/crashes.ts';
import { crashReporter, watchForCrashes } from './watchForCrashes.ts';

const theSwitch = vi.hoisted(() => ({ collectsCrashes: true }));
vi.mock('../../../shared/crashSwitch.ts', () => theSwitch);

const crashAt = (column: number) =>
  Object.assign(new TypeError('x is not a function'), {
    stack: `ie@${window.location.origin}/assets/index-a.js:1:${column}`,
  });

let sent: Crash[];
let listen: MockInstance<typeof window.addEventListener>;

beforeEach(() => {
  sent = [];
  theSwitch.collectsCrashes = true;
  listen = vi.spyOn(window, 'addEventListener');
  vi.spyOn(console, 'error').mockReturnValue();
  vi.stubGlobal('fetch', (path: string, init: RequestInit) => {
    if (path === '/api/crashes') sent.push(crashSchema.parse(JSON.parse(String(init.body))));
    return Promise.resolve(new Response(null, { status: 204 }));
  });
});

afterEach(() => {
  for (const [type, listener] of listen.mock.calls) window.removeEventListener(type, listener);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const places = () => sent.map(({ place }) => place);

describe('watchForCrashes', () => {
  it('counts errors, promises nobody handled and what a boundary caught', () => {
    const { onCaughtError } = watchForCrashes();
    window.dispatchEvent(new ErrorEvent('error', { error: crashAt(1) }));
    // jsdom has no PromiseRejectionEvent.
    window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: crashAt(2) }));
    const caught = crashAt(3);
    onCaughtError?.(caught, {});

    expect(places()).toEqual(['index-a.js:1:1', 'index-a.js:1:2', 'index-a.js:1:3']);
    expect(sent[0]).toMatchObject({ version: 'local', page: null });
    expect(console.error).toHaveBeenCalledWith(caught);
  });

  it('listens to nothing while the switch is off', () => {
    theSwitch.collectsCrashes = false;
    expect(watchForCrashes()).toEqual({});
    expect(listen).not.toHaveBeenCalled();
  });
});

describe('crashReporter', () => {
  it('sends each crash once, and five at most', () => {
    const report = crashReporter();
    for (const column of [1, 1, 2, 3, 4, 5, 6, 7]) report(crashAt(column));
    expect(places()).toEqual([1, 2, 3, 4, 5].map((column) => `index-a.js:1:${column}`));
  });

  it('never throws, whatever it’s given', () => {
    const awkward = Object.defineProperty(new Error('Odd'), 'stack', {
      get: () => {
        throw new Error('No stack for you');
      },
    });
    expect(() => crashReporter()(awkward)).not.toThrow();
    expect(sent).toEqual([]);
  });
});
