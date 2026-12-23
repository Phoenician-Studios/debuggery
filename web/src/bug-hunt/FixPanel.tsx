import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import type { FixOption, LevelProject } from '../levels/recording.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { FallbackBoundary } from './FallbackBoundary.tsx';
import { FixChoices } from './FixChoices.tsx';
import { FixTabs, type FixTab } from './FixTabs.tsx';
import type { WrittenFixVerdict } from './writtenFix.ts';

// The editor and the Runner are big, and only JavaScript and TypeScript Levels need them.
const WrittenFixEditor = lazy(() => import('./WrittenFixEditor.tsx'));

interface FixPanelProps {
  /** The line that needs fixing, so nobody has to scroll back to it. */
  foundLine: ReactNode;
  fixes: readonly FixOption[];
  rejectedFixIds: readonly string[];
  onChoose: (fixId: string) => void;
  /** Present when the player can write a fix and test it here. */
  writing?: WritingSetup | undefined;
}

interface WritingSetup {
  /** The tab that's open at first. */
  startOn: FixTab;
  onTabChange: (tab: FixTab) => void;
  project: LevelProject;
  file: string;
  faultLine: number;
  onTested: (code: string, verdict: WrittenFixVerdict) => void;
  startRun?: StartRun | undefined;
}

/** Where the player fixes the bug once they've found it: by writing a fix, picking one, or both. */
export function FixPanel({ foundLine, fixes, rejectedFixIds, onChoose, writing }: FixPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // This appears above the code, which may be scrolled out of view on a long file.
    headingRef.current?.focus();
  }, []);

  const choices = <FixChoices fixes={fixes} rejectedFixIds={rejectedFixIds} onChoose={onChoose} />;
  return (
    <section className="fix-panel" aria-labelledby="fix-panel-heading">
      <h2 id="fix-panel-heading" ref={headingRef} tabIndex={-1}>
        How would you fix it?
      </h2>
      {foundLine}
      {writing ? (
        <FixTabs
          initial={writing.startOn}
          onSelect={writing.onTabChange}
          write={
            <EditorLoader>
              <WrittenFixEditor
                project={writing.project}
                file={writing.file}
                faultLine={writing.faultLine}
                onTested={writing.onTested}
                startRun={writing.startRun}
              />
            </EditorLoader>
          }
          pick={choices}
        />
      ) : (
        choices
      )}
    </section>
  );
}

function EditorLoader({ children }: { children: ReactNode }) {
  return (
    <FallbackBoundary
      fallback={
        <p className="notice" role="alert">
          The editor didn’t load, so this Level can only be fixed by picking a fix for now.
        </p>
      }
    >
      <Suspense fallback={<LoadingEditor />}>{children}</Suspense>
    </FallbackBoundary>
  );
}

/** Only says so once loading takes long enough to notice. */
function LoadingEditor() {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p role="status" className="hint">
      {isSlow && 'Loading the editor…'}
    </p>
  );
}
