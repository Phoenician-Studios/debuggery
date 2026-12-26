import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '../useMediaQuery.ts';
import { columnsCutOff, nextLeft, type Column, type View } from './tableView.ts';

interface WideTableProps {
  labelledBy: string;
  /** The table's head and body. */
  children: ReactNode;
}

interface Reach {
  isWider: boolean;
  isScrolled: boolean;
  cutOff: readonly string[];
}

function columnsOf(scroller: HTMLElement): Column[] {
  return Array.from(scroller.querySelectorAll('th'), (heading) => ({
    name: heading.textContent,
    left: heading.offsetLeft,
    right: heading.offsetLeft + heading.offsetWidth,
  }));
}

function viewOf({ scrollLeft, clientWidth }: HTMLElement): View {
  return { left: scrollLeft, right: scrollLeft + clientWidth };
}

function reachOf(scroller: HTMLElement): Reach {
  const columns = columnsOf(scroller);
  const { left, right } = viewOf(scroller);
  return {
    isWider: columnsCutOff(columns, { left: 0, right: right - left }).length > 0,
    isScrolled: left > 0,
    cutOff: columnsCutOff(columns, { left, right }),
  };
}

/** A table that says which of its columns don't fit, and brings them into view. */
export function WideTable({ labelledBy, children }: WideTableProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [reach, setReach] = useState<Reach>({ isWider: false, isScrolled: false, cutOff: [] });
  const isStill = useReducedMotion();

  const measure = useCallback(() => {
    if (scroller.current) setReach(reachOf(scroller.current));
  }, []);

  // Watching the table as well catches the code font arriving, which changes its columns.
  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (scroller.current) {
      observer.observe(scroller.current);
      for (const table of scroller.current.children) observer.observe(table);
    }
    return () => observer.disconnect();
  }, [measure]);

  function showNext() {
    if (!scroller.current) return;
    const left = nextLeft(columnsOf(scroller.current), viewOf(scroller.current));
    scroller.current.scrollTo({ left, behavior: isStill ? 'instant' : 'smooth' });
  }

  return (
    <>
      {reach.isWider && (
        <button type="button" className="data-table__more" onClick={showNext}>
          {reach.cutOff.length > 0
            ? `More columns: ${reach.cutOff.join(', ')}`
            : 'Back to the first column'}
        </button>
      )}
      {/* Focusable, so a keyboard can scroll it with the arrow keys too. */}
      <div
        ref={scroller}
        className="data-table__scroll"
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        data-more-left={reach.isScrolled}
        data-more-right={reach.cutOff.length > 0}
        onScroll={measure}
      >
        <table>{children}</table>
      </div>
    </>
  );
}
