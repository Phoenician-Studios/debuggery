import { describe, expect, it } from 'vitest';
import { clockTime, count, percent, seconds } from './format.ts';

it.each([
  [0, '08:00:00'],
  [372.9, '08:06:12'],
  [3600, '09:00:00'],
])('%d seconds after eight is %s', (after, time) => {
  expect(clockTime(8, after)).toBe(time);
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
