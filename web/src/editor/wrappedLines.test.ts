// @vitest-environment jsdom
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { afterEach, expect, it } from 'vitest';
import { wrappedLines } from './wrappedLines.ts';

let view: EditorView | null = null;
afterEach(() => view?.destroy());

const hangs = (editor: EditorView) =>
  [...editor.dom.querySelectorAll<HTMLElement>('.cm-line')].map((line) =>
    line.style.getPropertyValue('--hang').trim(),
  );

it('follows the indentation of each line, also after a change', () => {
  view = new EditorView({
    state: EditorState.create({ doc: 'if (a) {\n  b();\n\n}', extensions: [wrappedLines] }),
  });
  expect(hangs(view)).toEqual(['2ch', '4ch', '2ch', '2ch']);
  view.dispatch({ changes: { from: view.state.doc.line(2).from, insert: '  ' } });
  expect(hangs(view)).toEqual(['2ch', '6ch', '2ch', '2ch']);
});
