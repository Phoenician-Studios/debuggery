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

/** Every colour here has at least 4.5:1 contrast on the editor's background. */
const syntax = HighlightStyle.define([
  { tag: tags.keyword, color: '#c3b1ff' },
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], color: '#8ee6ad' },
  { tag: [tags.number, tags.bool, tags.null], color: '#ffb59a' },
  { tag: tags.comment, color: '#9a9eb8', fontStyle: 'italic' },
  { tag: [tags.typeName, tags.className], color: '#7fe3dc' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#a4c4ff' },
]);

export const editorTheme = [surface, syntaxHighlighting(syntax)];
