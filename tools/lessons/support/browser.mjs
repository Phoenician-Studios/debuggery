/**
 * Loaded before a browser, React or Angular example. Gives Node the parts of a browser that rendering
 * needs, the same way this repo's component tests do.
 */
import { JSDOM } from 'jsdom';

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
