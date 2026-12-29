import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { syntaxClasses } from '../code/syntaxClasses.ts';

const surface = EditorView.theme(
  {
    '&': { backgroundColor: 'var(--code-bg)', color: 'var(--ink)' },
    // The box around the editor has the outline.
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'var(--mono)', fontSize: '0.875rem', lineHeight: '1.6' },
    '.cm-content': { caretColor: 'var(--starlight)', padding: '0.75rem 0' },
    '.cm-cursor': { borderLeftColor: 'var(--starlight)' },
    '.cm-gutters': {
      backgroundColor: 'var(--code-bg)',
      color: 'var(--code-muted)',
      border: 'none',
    },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '2.5rem', padding: '0 0.75rem 0 0.5rem' },
    // Only while typing, so an example that's just being read has no line picked out.
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'transparent' },
    '&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter': {
      backgroundColor: 'rgb(255 255 255 / 0.05)',
    },
    '&.cm-focused .cm-activeLineGutter': { color: 'var(--ink)' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
      { backgroundColor: '#3a4670' },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'transparent',
      outline: '1px solid var(--starlight)',
    },
    // The same green as the line the player found in a Level's read-only code.
    '.cm-marked-gutter, .cm-marked-line, &.cm-focused .cm-marked-line': {
      backgroundColor: 'var(--good-shade)',
    },
    '.cm-marked-gutter': { boxShadow: 'inset 4px 0 var(--good)' },
    // Drawn with text-decoration, because the default is an image in a color of its own.
    '.cm-lintRange-error': {
      backgroundImage: 'none',
      textDecoration: 'underline wavy var(--bad)',
      textDecorationSkipInk: 'none',
      textUnderlineOffset: '3px',
    },
    '.cm-tooltip': {
      maxWidth: 'min(36rem, 90vw)',
      border: '1px solid var(--line)',
      backgroundColor: 'var(--panel-raised)',
      color: 'var(--ink)',
    },
    '.cm-diagnostic-error': { borderLeftColor: 'var(--bad)' },
    '.cm-diagnosticText': { whiteSpace: 'pre-wrap' },
  },
  { dark: true },
);

export const editorTheme = [surface, syntaxHighlighting(HighlightStyle.define(syntaxClasses))];
