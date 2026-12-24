import { expect, it } from 'vitest';
import { LostUpdates } from './lost-updates/LostUpdates.tsx';
import { loadExperiments } from './loadExperiments.ts';

it('gives the experiments by name', async () => {
  expect(await loadExperiments(['lost-updates'])).toEqual({ 'lost-updates': LostUpdates });
  expect(await loadExperiments([])).toEqual({});
});

it('refuses a name that nothing has', async () => {
  await expect(loadExperiments(['nope'])).rejects.toThrow('no experiment called nope');
});
