import { expect, it } from 'vitest';
import { colorFile } from './colorFile.ts';

it.each([
  ['src/Menu.java', 'boolean isOpen;', ['boolean', 'syntax-type']],
  ['src/menu.js', 'const isOpen = true;', ['const', 'syntax-keyword']],
  ['src/menu.ts', 'const isOpen = true;', ['const', 'syntax-keyword']],
  ['migrations/1.sql', 'ALTER TABLE loans;', ['ALTER', 'syntax-keyword']],
  ['tools/menu.py', 'def open_menu():', ['def', 'syntax-keyword']],
])('colors %s as its own language', (path, code, firstPiece) => {
  expect(colorFile(path, code)[0]?.[0]).toEqual(firstPiece);
});

it.each(['pom.xml', 'settings/live.env', 'Dockerfile'])('leaves %s plain', (path) => {
  expect(colorFile(path, 'const a = 1\n\nb')).toEqual([
    [['const a = 1', '']],
    [['', '']],
    [['b', '']],
  ]);
});
