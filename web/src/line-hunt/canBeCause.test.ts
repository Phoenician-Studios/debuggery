import { describe, expect, it } from 'vitest';
import { incidents } from '../catalog/incidents.ts';
import { levels } from '../catalog/levels.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { loadRecording } from '../levels/loadRecording.ts';
import { canBeCause } from './canBeCause.ts';

it.each(['const total = 0;', '} else {', '  @Transactional', 'a.b(); // adds it', '0,'])(
  'offers %s',
  (line) => {
    expect(canBeCause(line)).toBe(true);
  },
);

it.each(['', '   ', '}', '  });', '`);', '// Adds it', '/** Adds it', ' * to the cart', ' */'])(
  'does not offer "%s"',
  (line) => {
    expect(canBeCause(line)).toBe(false);
  },
);

describe('every line that counts as a right answer', () => {
  it.each([
    ...levels.map(({ id }) => [id, () => loadRecording(id)] as const),
    ...incidents.map(({ id }) => [id, () => loadIncident(id)] as const),
  ])('can be picked in %s', async (_id, load) => {
    const { files, fault, acceptedLines = [] } = await load();
    const blocked = [fault, ...acceptedLines].filter(({ file, line }) => {
      const text = files.find(({ path }) => path === file)?.lines[line - 1];
      return text === undefined || !canBeCause(text);
    });
    expect(blocked).toEqual([]);
  });
});
