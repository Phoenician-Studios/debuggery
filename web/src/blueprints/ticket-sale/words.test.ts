import { describe, expect, it } from 'vitest';
import { clockTime, seatCode, seatName } from './words.ts';

describe('clockTime', () => {
  it.each([
    [0, '19:00:00'],
    [372.9, '19:06:12'],
    [3600, '20:00:00'],
  ])('%d seconds after the doors open is %s', (seconds, time) => {
    expect(clockTime(seconds)).toBe(time);
  });
});

describe('seats', () => {
  it.each([
    [0, 'row 1, seat 1', '1-1'],
    [49, 'row 1, seat 50', '1-50'],
    [50, 'row 2, seat 1', '2-1'],
    [1499, 'row 30, seat 50', '30-50'],
  ])('names seat %d', (seat, name, code) => {
    expect(seatName(seat)).toBe(name);
    expect(seatCode(seat)).toBe(code);
  });
});
