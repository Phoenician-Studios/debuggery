import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readProblem } from './readProblem.ts';

const example = path.join(import.meta.dirname, '../../problems/connect-once');

describe('readProblem', () => {
  let folder = '';
  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'debuggery-problem-'));
    cpSync(example, folder, { recursive: true });
  });
  afterEach(() => rmSync(folder, { recursive: true }));

  it('puts the settings and every file together', () => {
    const problem = readProblem(folder);
    expect(problem.id).toBe('connect-once');
    expect(problem.starter).toContain('Not written yet');
    expect(problem.visibleTest).not.toBe(problem.hiddenTest);
  });

  it('stops when a file is missing', () => {
    rmSync(path.join(folder, 'approach.md'));
    expect(() => readProblem(folder)).toThrow(/approach\.md/);
  });
});
