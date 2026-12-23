// @vitest-environment jsdom
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { afterEach, expect, it } from 'vitest';
import { markedLine, scrollToLine } from './markedLine.ts';

let view: EditorView | null = null;
afterEach(() => view?.destroy());

function open(doc: string, line: number) {
  view = new EditorView({ state: EditorState.create({ doc, extensions: [markedLine(line)] }) });
  return view;
}
const tinted = (editor: EditorView) =>
  [...editor.dom.querySelectorAll('.cm-marked-line')].map((line) => line.textContent);

it('tints the line it was given', () => {
  expect(tinted(open('one\ntwo\nthree', 2))).toEqual(['two']);
});

it('keeps the tint on that line when a line is added above it', () => {
  const editor = open('one\ntwo\nthree', 2);
  editor.dispatch({ changes: { from: 0, insert: 'zero\n' } });
  expect(tinted(editor)).toEqual(['two']);
});

it('ignores a line the code does not have', () => {
  const editor = open('just one line', 15);
  expect(tinted(editor)).toEqual([]);
  expect(() => scrollToLine(editor, 15)).not.toThrow();
});
