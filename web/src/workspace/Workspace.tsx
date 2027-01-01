import {
  use,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { ClosedWork } from '../play-access/ClosedWork.tsx';
import { PlayAccessContext } from '../play-access/playAccessContext.ts';
import { browserStore, type KeyValueStore } from '../storage/store.ts';
import { useControlStyle, useIsTakenOver } from '../useIsTakenOver.ts';
import {
  briefWidths,
  loadBriefWidth,
  saveBriefWidth,
  widthAfterKey,
  withinLimits,
} from './briefWidth.ts';
import './workspace.css';

interface WorkspaceProps {
  /** What the player was told: the title, the report and the steps. */
  brief: ReactNode;
  /** What the player answers with. Without one, the work gets its room. */
  desk?: ReactNode;
  /** Where the two share a column, puts the desk on top, because the player is busy there. */
  isDeskFirst?: boolean;
  /** The code, the evidence or the system. */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  store?: KeyValueStore;
}

/**
 * The layout of everything there is to solve. Wide screens have the brief, the work and the desk
 * side by side. A laptop has the desk under the brief, and a phone has them all in one column. The
 * work starts at the top of its own column, so nothing that appears on the desk can move it.
 */
export function Workspace({
  brief,
  desk,
  isDeskFirst = false,
  children,
  className = '',
  style,
  store: givenStore,
}: WorkspaceProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const access = use(PlayAccessContext);
  const isTakenOver = useIsTakenOver();
  const controlStyle = useControlStyle();
  const [width, setWidth] = useState(() => loadBriefWidth(store));
  const briefRef = useRef<HTMLDivElement>(null);

  function resize(newWidth: number) {
    setWidth(newWidth);
    saveBriefWidth(store, newWidth);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !briefRef.current) return;
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    resize(withinLimits((event.clientX - briefRef.current.getBoundingClientRect().left) / rem));
  }

  const shownDesk = access === 'open' ? desk : undefined;
  return (
    <article
      className={`workspace ${className}`}
      data-has-desk={shownDesk !== undefined}
      data-desk-first={isDeskFirst}
      // Until the app is there, the script in index.html says how wide this browser left it.
      style={{ ...style, ...(isTakenOver && { '--brief-width': `${width}rem` }) }}
    >
      <div className="workspace__side">
        <div className="workspace__brief" ref={briefRef}>
          {brief}
        </div>
        {shownDesk !== undefined && <div className="workspace__desk">{shownDesk}</div>}
      </div>
      {/* A separator that takes focus is a control: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/ */}
      <div
        className="workspace__divider"
        role="separator"
        aria-orientation="vertical"
        aria-label="Width of the left column"
        aria-valuemin={briefWidths.least}
        aria-valuemax={briefWidths.most}
        aria-valuenow={isTakenOver ? width : briefWidths.usual}
        tabIndex={0}
        style={controlStyle}
        onKeyDown={(event) => {
          const newWidth = widthAfterKey(event.key, width);
          if (newWidth === undefined) return;
          event.preventDefault();
          resize(newWidth);
        }}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
        onDoubleClick={() => resize(briefWidths.usual)}
      />
      <div className="workspace__work">
        {access === 'open' ? children : <ClosedWork reason={access} store={store} />}
      </div>
    </article>
  );
}
