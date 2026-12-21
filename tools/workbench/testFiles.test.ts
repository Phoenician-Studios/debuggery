import { describe, expect, it } from 'vitest';
import { isTestCode } from './testFiles.ts';

describe('isTestCode', () => {
  it.each([
    ['src/test/java/com/example/shop/OrderServiceTest.java', true],
    ['test/stock.test.js', true],
    ['tests/helpers.js', true],
    ['src/stock.test.mjs', true],
    ['src/main/java/com/example/shop/OrderService.java', false],
    ['src/stock.js', false],
    ['src/test/resources/application.properties', false],
    ['src\\test\\java\\WindowsTest.java', true],
  ])('%s → %s', (path, expected) => {
    expect(isTestCode(path)).toBe(expected);
  });
});
