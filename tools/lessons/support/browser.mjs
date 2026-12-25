/**
 * Loaded before a React or Angular example. Gives Node the parts of a browser that rendering
 * needs, the same way this repo's component tests do.
 */
import { JSDOM } from 'jsdom';
import { mock } from 'node:test';

const { window } = new JSDOM('<!doctype html><body></body>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});
for (const name of Object.getOwnPropertyNames(window)) {
  if (!(name in globalThis)) globalThis[name] = window[name];
}
// Node has its own versions of these, and jsdom only accepts events and forms made with jsdom's.
for (const name of ['Event', 'EventTarget', 'CustomEvent', 'MessageEvent', 'FormData']) {
  globalThis[name] = window[name];
}

/**
 * Stops the clock and returns a function that moves it on, so that what an example prints doesn't
 * depend on how busy the computer is. Promises get their turn after every step.
 */
globalThis.stopClock = () => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const step = 10;
  return async (ms) => {
    const promises = () => new Promise((resolve) => setImmediate(resolve));
    await promises();
    for (let passed = 0; passed < ms; passed += step) {
      mock.timers.tick(step);
      await promises();
    }
  };
};
