import { readFileSync } from 'node:fs';
import { required } from './required.ts';

const html = readFileSync('web/index.html', 'utf8');

/** The script inside index.html, which runs before anything else has loaded. */
export const inlineScript = required(
  new DOMParser().parseFromString(html, 'text/html').querySelector('head script:not([type])'),
  "the page's own script",
).textContent;
