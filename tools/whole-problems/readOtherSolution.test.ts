import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readOtherSolution } from './readOtherSolution.ts';

describe('readOtherSolution', () => {
  let folder = '';
  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'debuggery-solution-'));
    writeFileSync(path.join(folder, 'Solution.java'), 'class Solution {\n}\n');
  });
  afterEach(() => rmSync(folder, { recursive: true }));

  it('colors the code, and leaves out the notes when there are none', () => {
    const { colored, notesHtml } = readOtherSolution(path.join(folder, 'Solution.java'));
    expect(colored.map((line) => line.map(([text]) => text).join(''))).toEqual([
      'class Solution {',
      '}',
    ]);
    expect(colored[0]?.[0]).toEqual(['class', expect.stringMatching(/./)]);
    expect(notesHtml).toBeUndefined();
  });

  it('turns the notes beside it into HTML', () => {
    writeFileSync(path.join(folder, 'notes.md'), 'A set has no `get`.\n');
    const { notesHtml } = readOtherSolution(path.join(folder, 'Solution.java'));
    expect(notesHtml).toBe('<p>A set has no <code>get</code>.</p>\n');
  });
});
