import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { checkRound, startRound, type RoundPlaces } from './rounds.ts';

const roundsDir = fileURLToPath(new URL('../rounds/__fixtures__/', import.meta.url));

let places: RoundPlaces;
let printed: string[];

beforeEach(async () => {
  places = { roundsDir, workbenchDir: await mkdtemp(join(tmpdir(), 'debuggery-rounds-test-')) };
  printed = [];
  vi.spyOn(console, 'log').mockImplementation((line: string) => void printed.push(line));
});

afterEach(async () => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
  await rm(places.workbenchDir, { recursive: true, force: true });
});

it("counts every task as failed when the player's code doesn't load, and says why", async () => {
  await startRound(places, 'tally', false);
  const attempt = join(places.workbenchDir, 'tally', 'project');
  await writeFile(join(attempt, 'src/tally.js'), 'export function countAbove(numbers {');
  await checkRound(places, 'tally');

  expect(printed).toContain('✘ Bug: The count includes the threshold');
  expect(printed).toContain('✘ Feature: Add reset');
  expect(printed).toContain("The project doesn't load:");
  expect(process.exitCode).toBe(1);
});
