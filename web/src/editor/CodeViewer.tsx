import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers } from '@codemirror/view';
import { useEffect, useRef } from 'react';
import { languageSupport, type CodeLanguage } from './languages.ts';
import { editorTheme } from './theme.ts';

interface CodeViewerProps {
  label: string;
  code: string;
  language: CodeLanguage;
}

/** Code to read, coloured like the editor. It can be focused, so a keyboard can scroll it. */
export function CodeViewer({ label, code, language }: CodeViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: code,
        extensions: [
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          lineNumbers(),
          languageSupport(language),
          editorTheme,
          EditorView.contentAttributes.of({
            'aria-label': label,
            'aria-readonly': 'true',
            tabindex: '0',
          }),
        ],
      }),
    });
    return () => view.destroy();
  }, [label, code, language]);

  return <div ref={hostRef} className="editor__code" />;
}
