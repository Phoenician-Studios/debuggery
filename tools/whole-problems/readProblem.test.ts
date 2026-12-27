import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

  it('adds what’s only true in TypeScript, if there’s something to say', () => {
    rmSync(path.join(folder, 'languages'), { recursive: true, force: true });
    expect(readProblem(folder).typeScriptNotes).toBeUndefined();
    mkdirSync(path.join(folder, 'languages'));
    writeFileSync(path.join(folder, 'languages/typescript.md'), 'A `Map` keeps its order.');
    expect(readProblem(folder).typeScriptNotes).toBe('A `Map` keeps its order.');
  });

  it('stops when a file is missing', () => {
    rmSync(path.join(folder, 'approach.md'));
    expect(() => readProblem(folder)).toThrow(/approach\.md/);
  });

  it('reads a Problem in SQL, with the tables that the query is about', () => {
    const problem = readProblem(path.join(import.meta.dirname, '../../problems/rides-in-june'));
    expect(problem.tables).toContain('create table station');
    expect(problem.starter).toContain('from station');
    expect(problem.visibleTest).toContain('-- expect:');
  });
});
