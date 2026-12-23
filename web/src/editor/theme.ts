import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

const surface = EditorView.theme(
  {
    '&': { backgroundColor: 'var(--code-bg)', color: 'var(--ink)' },
    '&.cm-focused': { outline: '3px solid #8fc1ff', outlineOffset: '2px' },
    '.cm-scroller': { fontFamily: 'var(--mono)', fontSize: '0.875rem', lineHeight: '1.6' },
    '.cm-content': { caretColor: 'var(--starlight)', padding: '0.75rem 0' },
    '.cm-cursor': { borderLeftColor: 'var(--starlight)' },
    '.cm-gutters': {
      backgroundColor: 'var(--code-bg)',
      color: 'var(--code-muted)',
      border: 'none',
    },
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'rgb(255 255 255 / 0.04)' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
      { backgroundColor: '#3a4670' },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'transparent',
      outline: '1px solid var(--starlight)',
    },
    // Drawn with text-decoration, because the default is an image in a colour of its own.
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

/** Which class each kind of word gets. The colours are in practice.css. */
export const syntaxColours = HighlightStyle.define([
  { tag: tags.keyword, class: 'syntax-keyword' },
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], class: 'syntax-string' },
  { tag: [tags.number, tags.bool, tags.null], class: 'syntax-value' },
  { tag: tags.comment, class: 'syntax-comment' },
  { tag: [tags.typeName, tags.className], class: 'syntax-type' },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    class: 'syntax-function',
  },
]);

export const editorTheme = [surface, syntaxHighlighting(syntaxColours)];
