import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { bracketMatching, indentOnInput, indentUnit } from '@codemirror/language';
import { setDiagnostics } from '@codemirror/lint';
import { EditorState } from '@codemirror/state';
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { useEffect, useId, useRef, type RefObject } from 'react';
import { FileTab } from '../code/FileTab.tsx';
import { languageSupport } from '../code/languages.ts';
import { editorKeys } from './editorKeys.ts';
import { markedLine, scrollToLine } from './markedLine.ts';
import { editorTheme } from './theme.ts';
import { wrappedLines } from './wrappedLines.ts';

/** A stretch of code to underline, with what's wrong there. */
export interface CodeMark {
  from: number;
  to: number;
  message: string;
}

export interface CodeEditorProps {
  label: string;
  /** Shown on the tab above the code. */
  fileName: string;
  /** What the code is written in, for the colors. */
  language?: 'typescript' | 'sql';
  /** The code to start with. Give the editor a new `key` to replace what's in it. */
  initialCode: string;
  onChange: (code: string) => void;
  /** Called on Ctrl+Enter, or Cmd+Enter on a Mac. */
  onRun: () => void;
  /** Leave it out while the marks for the current code aren't known. The old ones stay put. */
  marks?: readonly CodeMark[] | undefined;
  /** A line, 1-based, to tint and bring into view when the editor opens. */
  markedLine?: number | undefined;
  /** A bar that can cover the last lines on the screen. The cursor stays clear of it. */
  barRef?: RefObject<HTMLElement | null>;
}

/** How much of the window's lower edge a bar takes up. On a phone it stays below the code. */
function coveredBy(bar: HTMLElement | null | undefined): number {
  return bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
}

/**
 * An editor for TypeScript or SQL. It has no autocomplete, on purpose: this is practice for writing code
 * yourself. Tab indents, and Escape then Tab moves on, which the note underneath explains.
 */
export function CodeEditor({
  label,
  fileName,
  language = 'typescript',
  initialCode,
  onChange,
  onRun,
  marks,
  markedLine: lineToMark,
  barRef,
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const noteId = useId();
  const initial = useRef({ code: initialCode, label, language, lineToMark });
  const handlers = useRef({ onChange, onRun });

  useEffect(() => {
    handlers.current = { onChange, onRun };
  });

  useEffect(() => {
    if (!hostRef.current) return;
    const runKey = {
      key: 'Mod-Enter',
      run: () => {
        handlers.current.onRun();
        return true;
      },
    };
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: initial.current.code,
        extensions: [
          keymap.of([runKey, indentWithTab, ...defaultKeymap, ...historyKeymap]),
          history(),
          lineNumbers(),
          drawSelection(),
          highlightActiveLine(),
          bracketMatching(),
          indentOnInput(),
          indentUnit.of('  '),
          initial.current.language === 'sql'
            ? languageSupport('sql')
            : javascript({ typescript: true }),
          // A long line wraps rather than running off the side of a phone, out of sight.
          wrappedLines,
          initial.current.lineToMark ? markedLine(initial.current.lineToMark) : [],
          EditorView.scrollMargins.of(() => ({ bottom: coveredBy(barRef?.current) })),
          editorTheme,
          EditorView.contentAttributes.of({
            'aria-label': initial.current.label,
            // Focusable already, but checkers such as axe don't count contenteditable.
            tabindex: '0',
            'aria-describedby': noteId,
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) handlers.current.onChange(update.state.doc.toString());
          }),
        ],
      }),
    });
    viewRef.current = view;
    if (initial.current.lineToMark) scrollToLine(view, initial.current.lineToMark);
    return () => view.destroy();
  }, [noteId, barRef]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !marks) return;
    const diagnostics = marks.map((mark) => ({ ...mark, severity: 'error' as const }));
    view.dispatch(setDiagnostics(view.state, diagnostics));
  }, [marks]);

  return (
    <div className="editor">
      <div className="editor__code">
        <FileTab name={fileName} />
        <div ref={hostRef} />
      </div>
      <p id={noteId} className="editor__note">
        {editorKeys}
      </p>
    </div>
  );
}
