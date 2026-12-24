import { RangeSetBuilder, type Extension } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';
import { hangOf } from '../code/hang.ts';

/** Gives every line on screen the place where it continues if it wraps. */
function hangs(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  for (const { from, to } of view.visibleRanges) {
    for (let position = from; position <= to;) {
      const line = view.state.doc.lineAt(position);
      const style = `--hang: ${hangOf(line.text)}`;
      builder.add(line.from, line.from, Decoration.line({ attributes: { style } }));
      position = line.to + 1;
    }
  }
  return builder.finish();
}

const hangingLines = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = hangs(view);
    }

    update({ docChanged, viewportChanged, view }: ViewUpdate) {
      if (docChanged || viewportChanged) this.decorations = hangs(view);
    }
  },
  { decorations: (plugin) => plugin.decorations },
);

/** Wraps a line that's too long, and starts the rest of it further in, like the code to read. */
export const wrappedLines: Extension = [
  EditorView.lineWrapping,
  hangingLines,
  EditorView.baseTheme({
    '.cm-line': {
      paddingLeft: 'calc(6px + var(--hang, 0ch))',
      textIndent: 'calc(-1 * var(--hang, 0ch))',
    },
  }),
];
