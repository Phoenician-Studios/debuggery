import { RangeSet, StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView, gutterLineClass, GutterMarker } from '@codemirror/view';

const tint = Decoration.line({ class: 'cm-marked-line' });

class MarkedGutter extends GutterMarker {
  override elementClass = 'cm-marked-gutter found-line-number';
}
const gutterMark = new MarkedGutter();

/**
 * Marks one line, 1-based, together with its number. The mark stays on that line as lines are added
 * or removed above it. A line the code doesn't have is left alone.
 */
export function markedLine(line: number): Extension {
  return StateField.define({
    create: (state) =>
      line <= state.doc.lines
        ? Decoration.set([tint.range(state.doc.line(line).from)])
        : Decoration.none,
    update: (tints, transaction) => tints.map(transaction.changes),
    provide: (field) => [
      EditorView.decorations.from(field),
      gutterLineClass.from(field, (tints) => {
        const { value, from } = tints.iter();
        return value ? RangeSet.of(gutterMark.range(from)) : RangeSet.empty;
      }),
    ],
  });
}

/** Brings a line, 1-based, to the middle of the view. */
export function scrollToLine(view: EditorView, line: number): void {
  if (line > view.state.doc.lines) return;
  view.dispatch({
    effects: EditorView.scrollIntoView(view.state.doc.line(line).from, { y: 'center' }),
  });
}
