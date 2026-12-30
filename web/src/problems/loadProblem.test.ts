import { describe, expect, it } from 'vitest';
import { problems } from '../catalog/problems.ts';
import { loadedProblem, loadProblem } from './loadProblem.ts';

describe('loadProblem', () => {
  it('fetches the parts the list leaves out, and keeps them', async () => {
    const id = 'connect-once';
    const listed = problems.find((problem) => problem.id === id);
    expect(listed).not.toHaveProperty('hints');
    expect(loadedProblem(id)).toBeUndefined();

    const problem = await loadProblem(id);
    expect(problem).toMatchObject({ ...listed });
    expect(problem.solution).toContain('export');
    expect(loadedProblem(id)).toBe(problem);
  });

  it('rejects an id with no files', async () => {
    await expect(loadProblem('nope')).rejects.toThrow('No files for nope');
  });
});
