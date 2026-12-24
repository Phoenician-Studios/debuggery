import { describe, expect, it } from 'vitest';
import { isInTestTree, isTestCode } from './testFiles.ts';

describe('isTestCode', () => {
  it.each([
    ['src/test/java/com/example/shop/OrderServiceTest.java', true],
    ['test/stock.test.js', true],
    ['tests/helpers.js', true],
    ['src/stock.test.mjs', true],
    ['src/main/java/com/example/shop/OrderService.java', false],
    ['test/desk.test.tsx', true],
    ['src/desk.test.tsx', true],
    ['src/Desk.tsx', false],
    ['test_tickets.py', true],
    ['tickets.py', false],
    ['src/stock.js', false],
    ['src/test/resources/application.properties', false],
    ['src\\test\\java\\WindowsTest.java', true],
  ])('%s → %s', (path, expected) => {
    expect(isTestCode(path)).toBe(expected);
  });
});

describe('isInTestTree', () => {
  it.each([
    ['test/fixtures/input.json', true],
    ['src/test/resources/data.sql', true],
    ['src/main/resources/application.properties', false],
    ['src/sum.js', false],
  ])('%s → %s', (path, expected) => {
    expect(isInTestTree(path)).toBe(expected);
  });
});
