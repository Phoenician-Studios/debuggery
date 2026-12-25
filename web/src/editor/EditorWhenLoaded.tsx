import { useEffect, useRef, useState } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { FileTab } from '../code/FileTab.tsx';
import { useIsTakenOver } from '../useIsTakenOver.ts';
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
  const isTakenOver = useIsTakenOver();
  const [hasFailed, setHasFailed] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  /**
   * The height the code took up. The editor guesses its own until it's scrolled into view, too high
   * or too low, so without this the page would jump under someone reading further down.
   */
  const [heldHeight, setHeldHeight] = useState<number>();

  useEffect(() => {
    let isCurrent = true;
    loadEditor().then(
      (editor) => {
        if (!isCurrent) return;
        // Not offsetHeight, which is rounded, so a page with a few editors would still move.
        setHeldHeight(hostRef.current?.getBoundingClientRect().height);
        setEditor(() => editor.CodeEditor);
      },
      () => isCurrent && setHasFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [loadEditor]);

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
      style={heldHeight === undefined ? undefined : { height: heldHeight, overflow: 'clip' }}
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
            // It isn't true of a page that the build wrote until the app is there.
            <p className="editor__note" style={isTakenOver ? undefined : { visibility: 'hidden' }}>
              The editor is still loading. You can already run this code.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
