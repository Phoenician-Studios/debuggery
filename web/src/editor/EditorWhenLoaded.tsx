import { useEffect, useRef, useState } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { FileTab } from '../code/FileTab.tsx';
import type { CodeEditor, CodeEditorProps } from './CodeEditor.tsx';

type LoadEditor = () => Promise<{ CodeEditor: typeof CodeEditor }>;

const loadCodeEditor: LoadEditor = () => import('./CodeEditor.tsx');

interface EditorWhenLoadedProps extends CodeEditorProps {
  /** `initialCode`, colored. */
  colored: readonly ColoredLine[];
  loadEditor?: LoadEditor;
}

/**
 * Shows code to read at once, and swaps in the editor when it has arrived. The editor is far
 * bigger than a page of text, so nobody has to wait for it to start reading.
 */
export function EditorWhenLoaded({
  colored,
  loadEditor = loadCodeEditor,
  ...editorProps
}: EditorWhenLoadedProps) {
  const [Editor, setEditor] = useState<typeof CodeEditor>();
  const [hasFailed, setHasFailed] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  /**
   * The height the code took up. The editor guesses its own until it's scrolled into view, so
   * without this the page would jump under someone reading further down.
   */
  const [heldHeight, setHeldHeight] = useState<number>();

  useEffect(() => {
    let isCurrent = true;
    loadEditor().then(
      (editor) => {
        if (!isCurrent) return;
        hadFocus.current = hostRef.current?.contains(document.activeElement) ?? false;
        setHeldHeight(hostRef.current?.offsetHeight);
        setEditor(() => editor.CodeEditor);
      },
      () => isCurrent && setHasFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [loadEditor]);

  // Someone who had tabbed to the code would otherwise be sent back to the top of the page.
  useEffect(() => {
    if (Editor && hadFocus.current) {
      hostRef.current?.querySelector<HTMLElement>('[role="textbox"]')?.focus();
    }
  }, [Editor]);

  useEffect(() => {
    if (heldHeight === undefined) return;
    const letGo = () => setHeldHeight(undefined);
    window.addEventListener('resize', letGo);
    return () => window.removeEventListener('resize', letGo);
  }, [heldHeight]);

  return (
    <div
      ref={hostRef}
      className="editor-place"
      style={{ minHeight: heldHeight }}
      // By now it's on screen, and typing may make it shorter.
      onFocus={() => Editor && setHeldHeight(undefined)}
    >
      {Editor ? (
        <Editor {...editorProps} />
      ) : (
        <div className="editor">
          <div className="editor__code">
            <FileTab name={editorProps.fileName} />
            <CodeViewer label={editorProps.label} lines={colored} />
          </div>
          {hasFailed ? (
            <p className="editor__note editor__note--failed">
              The editor didn’t load, so you can’t change this code. You can still run it.
            </p>
          ) : (
            <p className="editor__note">
              The editor is still loading. You can already run this code.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
