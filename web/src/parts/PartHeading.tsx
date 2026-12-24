import type { ComponentProps, ReactNode } from 'react';
import './parts.css';

/**
 * What a part of a page is there for:
 * - `report`: what somebody says went wrong
 * - `task`: what to do about it
 * - `evidence`: what the system left behind
 * - `clue`: help along the way, such as hints and pins
 * - `answer`: what fixes it, or keeps it from coming back
 */
export type PartKind = 'report' | 'task' | 'evidence' | 'clue' | 'answer';

interface PartHeadingProps extends ComponentProps<'h2'> {
  kind: PartKind;
  level?: 2 | 3;
}

/** The heading of a part. Its color and drawing are the same for that kind on every page. */
export function PartHeading({ kind, level = 2, children, ...heading }: PartHeadingProps) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <Heading {...heading} className="part-heading" data-part={kind}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {drawings[kind]}
      </svg>
      <span>{children}</span>
    </Heading>
  );
}

const drawings: Record<PartKind, ReactNode> = {
  // A speech bubble, because a person said it.
  report: <path d="M4 5h16v11h-8.5L7 20v-4H4zM8 9h8M8 12h5" />,
  task: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  evidence: <path d="M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4" />,
  clue: <path d="M9.5 19h5M10 16c0-2-3-3-3-6.5a5 5 0 0 1 10 0c0 3.5-3 4.5-3 6.5z" />,
  answer: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};
