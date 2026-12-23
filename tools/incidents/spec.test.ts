import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { incidentSpecSchema, type IncidentSpec } from './spec.ts';

const spec = JSON.parse(
  await readFile(new URL('./__fixtures__/quiet-bell/incident.json', import.meta.url), 'utf8'),
) as IncidentSpec;

it('accepts a complete incident', () => {
  expect(incidentSpecSchema.safeParse(spec).success).toBe(true);
});

it.each([
  ['two correct fixes', { fixes: spec.fixes.map((fix) => ({ ...fix, correct: true })) }],
  ['no best prevention', { preventions: spec.preventions.map((p) => ({ ...p, worth: 'weak' })) }],
  ['two deploys with one id', { deploys: [...spec.deploys, ...spec.deploys] }],
])('refuses %s', (_, change) => {
  expect(incidentSpecSchema.safeParse({ ...spec, ...change }).success).toBe(false);
});
