// @vitest-environment jsdom
import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers } from '@codemirror/view';
import { afterEach, expect, it } from 'vitest';
import { markedLine, scrollToLine } from './markedLine.ts';

let view: EditorView | null = null;
afterEach(() => view?.destroy());

function open(doc: string, line: number) {
  const extensions = [lineNumbers(), markedLine(line)];
  view = new EditorView({ state: EditorState.create({ doc, extensions }) });
  return view;
}
const tinted = (editor: EditorView) =>
  [...editor.dom.querySelectorAll('.cm-marked-line')].map((line) => line.textContent);

const markedNumbers = (editor: EditorView) =>
  [...editor.dom.querySelectorAll('.cm-marked-gutter')].map((number) => number.textContent);

it('marks the line it was given, and its number', () => {
  const editor = open('one\ntwo\nthree', 2);
  expect(tinted(editor)).toEqual(['two']);
  expect(markedNumbers(editor)).toEqual(['2']);
});

it('keeps the mark on that line when a line is added above it', () => {
  const editor = open('one\ntwo\nthree', 2);
  editor.dispatch({ changes: { from: 0, insert: 'zero\n' } });
  expect(tinted(editor)).toEqual(['two']);
  expect(markedNumbers(editor)).toEqual(['3']);
});

it('ignores a line the code does not have', () => {
  const editor = open('just one line', 15);
  expect(tinted(editor)).toEqual([]);
  expect(markedNumbers(editor)).toEqual([]);
  expect(() => scrollToLine(editor, 15)).not.toThrow();
});
