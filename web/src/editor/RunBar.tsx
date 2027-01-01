import type { CSSProperties, ReactNode, RefObject } from 'react';
import './run-bar.css';

interface RunBarProps {
  ref: RefObject<HTMLDivElement | null>;
  /** The buttons. */
  children: ReactNode;
  /** What came of the latest run. */
  status: ReactNode;
  style?: CSSProperties | undefined;
}

/**
 * The buttons below an editor, and the result of the run. On a wide screen it stays in view while
 * the code is longer than the screen, because Ctrl+Enter runs the code from anywhere in it.
 */
export function RunBar({ ref, children, status, style }: RunBarProps) {
  return (
    <div ref={ref} className="run-bar">
      <div className="run-bar__buttons" style={style}>
        {children}
      </div>
      <p role="status" className="run-bar__status">
        {status}
      </p>
    </div>
  );
}
