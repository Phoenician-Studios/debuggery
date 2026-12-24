import { describe, expect, it } from 'vitest';
import { clockTime, count, percent, seatCode, seatName, seconds } from './words.ts';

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

describe('percent', () => {
  it.each([
    [0, '0%'],
    [0.004, 'under 1%'],
    [0.01, '1%'],
    [0.0101, '1.1%'],
    [0.013, '1.3%'],
    [0.07, '7%'],
    [0.874, '87%'],
  ])('writes %d as %s', (share, text) => {
    expect(percent(share)).toBe(text);
  });
});

it('puts commas in long numbers', () => {
  expect(count(13531)).toBe('13,531');
});

it.each([
  [0, '0 s'],
  [0.087, '0.09 s'],
  [3.44, '3.4 s'],
  [10, '10 s'],
])('writes %d seconds as %s', (value, text) => {
  expect(seconds(value)).toBe(text);
});
