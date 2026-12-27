import { useEffect, useRef, useState } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { FileTab } from '../code/FileTab.tsx';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import type { CodeEditor, CodeEditorProps } from './CodeEditor.tsx';
import { editorKeys } from './editorKeys.ts';

type LoadEditor = () => Promise<{ CodeEditor: typeof CodeEditor }>;

const loadCodeEditor: LoadEditor = () => import('./CodeEditor.tsx');

export interface EditorWhenLoadedProps extends CodeEditorProps {
  /** `initialCode`, colored. */
  colored: readonly ColoredLine[];
  /** Change it to put `initialCode` back in the editor. */
  copy?: number;
  loadEditor?: LoadEditor;
}

/**
 * Shows code to read at once, and swaps in the editor when it has arrived. The editor is far
 * bigger than a page of text, so nobody has to wait for it to start reading.
 */
export function EditorWhenLoaded({
  colored,
  copy,
  loadEditor = loadCodeEditor,
  ...editorProps
}: EditorWhenLoadedProps) {
  const [Editor, setEditor] = useState<typeof CodeEditor>();
  const isTakenOver = useIsTakenOver();
  const [hasFailed, setHasFailed] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  /**
   * The room the code took up. The editor guesses its height until it's scrolled into view, too high
   * or too low, so without this the page would jump under someone reading further down.
   */
  const [heldSize, setHeldSize] = useState<DOMRect>();

  useEffect(() => {
    let isCurrent = true;
    loadEditor().then(
      (editor) => {
        if (!isCurrent) return;
        // Not offsetHeight, which is rounded, so a page with a few editors would still move.
        setHeldSize(hostRef.current?.getBoundingClientRect());
        setEditor(() => editor.CodeEditor);
      },
      () => isCurrent && setHasFailed(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [loadEditor]);

  useEffect(() => {
    if (!heldSize) return;
    // A phone that hides its address bar resizes the window too, and the code is as high as it was.
    const letGoAtNewWidth = () => {
      if (hostRef.current?.getBoundingClientRect().width !== heldSize.width) setHeldSize(undefined);
    };
    window.addEventListener('resize', letGoAtNewWidth);
    return () => window.removeEventListener('resize', letGoAtNewWidth);
  }, [heldSize]);

  return (
    <div
      ref={hostRef}
      className="editor-place"
      style={heldSize && { height: heldSize.height, overflow: 'clip' }}
      // By now it's on screen, and typing may make it shorter.
      onFocus={() => Editor && setHeldSize(undefined)}
    >
      {Editor ? (
        <Editor key={copy} {...editorProps} />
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
            <div className="editor__notes">
              {/* It isn't true of a page that the build wrote until the app is there. */}
              <p
                className="editor__note"
                style={isTakenOver ? undefined : { visibility: 'hidden' }}
              >
                The editor is still loading. You can already run this code.
              </p>
              {/* The editor's own note can take more lines, and it has to fit in the same room. */}
              <p className="editor__note" style={{ visibility: 'hidden' }}>
                {editorKeys}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
