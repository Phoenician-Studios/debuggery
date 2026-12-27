import { describe, expect, it } from 'vitest';
import type { Rush } from './session.ts';
import { resultHeading, runButton, whatNext } from './rushWording.ts';

const rushes = { any: 'evening', first: 'first night', second: 'second night' };
const own = { ownCrowd: { people: 100 } };

describe('what a rush is called', () => {
  it.each<[Rush, string, string]>([
    ['first', 'Run the evening', 'How the evening went'],
    ['second', 'Run the second night', 'The second night'],
    [own, 'Run your own crowd', 'Your own crowd'],
  ])('names %o', (rush, button, heading) => {
    expect(runButton(rush, rushes)).toBe(button);
    expect(resultHeading(rush, rushes)).toBe(heading);
  });
});

describe('what to do after a run', () => {
  it.each<[Rush, boolean, RegExp]>([
    ['first', true, /ready for the second night/],
    ['first', false, /^Find out why/],
    ['second', true, /whole problem solved/],
    ['second', false, /^The first night went fine/],
    [own, true, /can handle this crowd.*doesn’t count toward solving/],
    [own, false, /missed a target with this crowd.*doesn’t count toward solving/],
  ])('after %o, passed: %s', (rush, isPassed, expected) => {
    expect(whatNext({ rush, isPassed, isStale: false }, rushes)).toMatch(expected);
  });

  it('asks for another run once the design has changed', () => {
    const next = whatNext({ rush: own, isPassed: true, isStale: true }, rushes);
    expect(next).toMatch(/^You’ve changed the design/);
  });
});
