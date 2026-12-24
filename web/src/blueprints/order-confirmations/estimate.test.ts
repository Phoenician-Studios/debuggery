import { expect, it } from 'vitest';
import { weekday } from './afternoon.ts';
import { firstDesign, type Design } from './design.ts';
import { measureLoad, sums, whyTheyDiffer } from './estimate.ts';
import { simulate } from './simulate.ts';

it('does the sums that the brief gives numbers for', () => {
  expect(sums).toMatchObject({ orders: 10, places: 104, placesThereAre: 80, workers: 5 });
});

it('measures full servers when checkouts wait for the email', () => {
  const measured = measureLoad(simulate(firstDesign, weekday).samples, firstDesign);
  expect(measured.places).toBeGreaterThan(75);
  expect(measured.workers).toBe(0);
  expect(whyTheyDiffer(firstDesign, measured)[0]).toMatch(/ran out of places/);
  expect(whyTheyDiffer(firstDesign, { ...measured, places: 40 })[0]).toMatch(/kept their places/);
});

it('measures busy workers when the email goes on the queue', () => {
  const design: Design = { ...firstDesign, beforeAnswer: 'order-and-stock', workers: 10 };
  const measured = measureLoad(simulate(design, weekday).samples, design);
  expect(measured.places).toBeLessThan(5);
  expect(measured.workers).toBe(10);
  expect(whyTheyDiffer(design, measured)[0]).toMatch(/don’t wait for the email/);
});
