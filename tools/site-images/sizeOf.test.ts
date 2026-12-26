import { expect, it } from 'vitest';
import { sizeOf } from './sizeOf.ts';

it('reads the size of a PNG', () => {
  const png = Buffer.alloc(24);
  png.writeUInt32BE(0x89504e47);
  png.writeUInt32BE(180, 16);
  png.writeUInt32BE(90, 20);
  expect(sizeOf(png)).toBe('180x90');
});

it.each(['c0', 'c2'])('finds the size of a JPEG after its other parts, in part %s', (kind) => {
  const start = 'ffd8';
  const comment = 'fffe0004abcd';
  const size = `ff${kind}0011080276${(1200).toString(16).padStart(4, '0')}`;
  expect(sizeOf(Buffer.from(start + comment + size, 'hex'))).toBe('1200x630');
});

it('refuses a file that is neither', () => {
  expect(() => sizeOf(Buffer.from('<svg viewBox="0 0 32 32" />'))).toThrow('Not a PNG or a JPEG');
});
