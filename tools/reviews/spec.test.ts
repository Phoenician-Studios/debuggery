import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { required } from '../../web/src/test/required.ts';
import { reviewSpecSchema, type ReviewSpec } from './spec.ts';

const spec = JSON.parse(
  await readFile(new URL('./__fixtures__/dim-a-lamp/review.json', import.meta.url), 'utf8'),
) as ReviewSpec;
const [belowZero, untested] = spec.points;
const point = required(belowZero, 'a point');

it('accepts a complete review, and one with nothing wrong in it', () => {
  expect(reviewSpecSchema.safeParse(spec).success).toBe(true);
  expect(reviewSpecSchema.safeParse({ ...spec, points: [] }).success).toBe(true);
});

it('takes a nit without proof', () => {
  const nit = { ...point, severity: 'nit', failingTest: undefined };
  expect(reviewSpecSchema.safeParse({ ...spec, points: [nit] }).success).toBe(true);
});

it.each([
  ['a problem without proof', { points: [{ ...point, failingTest: undefined }] }],
  ['a problem with two proofs', { points: [{ ...point, untestedRule: 'negative-rule' }] }],
  ['two points with one id', { points: [point, { ...untested, id: point.id }] }],
  ['no decoy', { decoys: [] }],
])('refuses %s', (_, change) => {
  expect(reviewSpecSchema.safeParse({ ...spec, ...change }).success).toBe(false);
});
