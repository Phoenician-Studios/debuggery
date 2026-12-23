import { StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView } from '@codemirror/view';

const tint = Decoration.line({ class: 'cm-marked-line' });

/**
 * Tints one line, 1-based, and keeps the tint on it as lines are added or removed above.
 * A line the code doesn't have is left alone.
 */
export function markedLine(line: number): Extension {
  return StateField.define({
    create: (state) =>
      line <= state.doc.lines
        ? Decoration.set([tint.range(state.doc.line(line).from)])
        : Decoration.none,
    update: (tints, transaction) => tints.map(transaction.changes),
    provide: (field) => EditorView.decorations.from(field),
  });
}

/** Brings a line, 1-based, to the middle of the view. */
export function scrollToLine(view: EditorView, line: number): void {
  if (line > view.state.doc.lines) return;
  view.dispatch({
    effects: EditorView.scrollIntoView(view.state.doc.line(line).from, { y: 'center' }),
  });
}
