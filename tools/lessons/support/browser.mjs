/**
 * Loaded before a React or Angular example. Gives Node the parts of a browser that rendering
 * needs, the same way this repo's component tests do.
 */
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><body></body>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});
for (const name of Object.getOwnPropertyNames(window)) {
  if (name in globalThis) continue;
  Object.defineProperty(globalThis, name, { configurable: true, get: () => window[name] });
}
globalThis.window = window;
// Node has these too, but jsdom only accepts its own.
for (const name of ['Event', 'EventTarget', 'CustomEvent', 'MessageEvent']) {
  globalThis[name] = window[name];
}
