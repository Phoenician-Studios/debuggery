import { describe, expect, it } from 'vitest';
import { mainClassOf, testClassesOf } from './javaClasses.ts';

describe('mainClassOf', () => {
  it('finds the class that main is in, wherever that is', () => {
    const app =
      '@SpringBootApplication\nclass ShopApp {\n    static void main(String[] args) {}\n}\n';
    expect(mainClassOf(app)).toBe('ShopApp');
    expect(mainClassOf(`class Prices {\n}\n\n${app}\nclass Cart {\n}\n`)).toBe('ShopApp');
  });

  it('is undefined when nothing has one', () => {
    expect(mainClassOf('class Prices {\n    int main;\n}\n')).toBeUndefined();
  });
});

describe('testClassesOf', () => {
  it('finds every class whose name ends in Test, in order', () => {
    const code = 'class Prices {}\n\n@SpringBootTest\nclass ShopTest {\n}\n\nclass CartTest {\n}\n';
    expect(testClassesOf(code)).toEqual(['ShopTest', 'CartTest']);
  });

  it('skips nested classes and names that only contain Test', () => {
    expect(testClassesOf('class TestData {}\n  class InnerTest {}\n')).toEqual([]);
  });
});
