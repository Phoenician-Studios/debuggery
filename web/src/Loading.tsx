import { useEffect, type ReactNode } from 'react';
import './loading.css';
import { useTimeLoading } from './useTimeLoading.ts';

/** How many blocks each kind of page has below its text, enough to fill the screen. */
const blocks = {
  /** Text to read, or a form. */
  article: 3,
  /** One item to a line, such as incidents. */
  rows: 6,
  /** Small cards side by side, such as Problems. */
  cards: 10,
  /** A few tall cards side by side: the labs. */
  columns: 3,
  /** A wide panel with smaller ones under it: Learn. */
  panels: 5,
  /** Totals beside a list: Progress. */
  overview: 6,
  /** Who the player is, and a card for each kind of thing to finish: Profile. */
  profile: 6,
  /** Something to solve: the report beside the code. */
  workspace: 1,
  /** The map draws itself, so only its text has a stand-in. */
  map: 0,
} as const;

export type LoadingShape = keyof typeof blocks;

export interface LoadingProps {
  shape: LoadingShape;
  /** The page's heading, if it's known before the page is here. */
  title?: string | undefined;
  /** Where the link above the heading leads. */
  back?: { name: string; href: string } | undefined;
}

/**
 * Stands in for a page that's still downloading. What's already known about it is there at once, in
 * the place it will keep. The rest is gray shapes, which come late enough that a fast connection
 * never sees them.
 */
export function Loading({ shape, title, back }: LoadingProps) {
  const isContinued = useTimeLoading() > 0;
  useEffect(() => {
    // The last page may have been scrolled further down than this one is long.
    if (!isContinued) window.scrollTo(0, 0);
  }, [isContinued]);

  return (
    <div className="loading" data-shape={shape}>
      <LoadingStatus />
      {shape === 'workspace' && <Skeleton className="loading__nav" />}
      <div className="loading__top">
        {back && (
          <a className="back-link" href={back.href}>
            ← {back.name}
          </a>
        )}
        {title === undefined ? <Skeleton className="loading__title" /> : <h1>{title}</h1>}
        <Skeleton className="loading__text">
          <SkeletonLines count={shape === 'article' ? 4 : 2} />
        </Skeleton>
        {shape === 'workspace' && <LoadingReport />}
      </div>
      <Skeleton className="loading__blocks">
        {Array.from({ length: blocks[shape] }, (_, index) => (
          <span key={index} className="loading__block">
            <SkeletonLines count={shape === 'workspace' ? 12 : 3} />
          </span>
        ))}
      </Skeleton>
    </div>
  );
}

export function LoadingStatus() {
  return (
    <p role="status" className="visually-hidden">
      Loading…
    </p>
  );
}

/** Where a report will be. */
export function LoadingReport() {
  return (
    <Skeleton className="loading__report loading__block">
      <SkeletonLines count={5} />
    </Skeleton>
  );
}

interface SkeletonProps {
  className: string;
  children?: ReactNode;
}

/** Gray shapes where something is still on its way. Screen readers have LoadingStatus instead. */
export function Skeleton({ className, children }: SkeletonProps) {
  const timeLoading = useTimeLoading();
  return (
    <div
      className={`skeleton ${className}`}
      aria-hidden="true"
      style={{ '--time-loading': `${timeLoading}ms` }}
    >
      {children}
    </div>
  );
}

export function SkeletonLines({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <span key={index} className="skeleton__line" />
  ));
}
