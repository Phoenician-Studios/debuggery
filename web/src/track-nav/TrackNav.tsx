import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useMediaQuery } from '../useMediaQuery.ts';
import { pageCount, type TrackPages } from './trackPages.ts';
import './track-nav.css';

interface TrackNavProps {
  track: TrackPages;
  /** The page that's open. */
  currentId: string;
  readIds?: readonly string[];
  /** The page's heading, where somebody using a keyboard goes to pass the list. */
  headingRef: RefObject<HTMLElement | null>;
  /** How wide the window has to be for the list to fit in the margin. The CSS says the same. */
  roomFrom?: '78rem' | '88rem';
}

/** Every page of a Track: beside the text when there's room, folded away when there isn't. */
export function TrackNav({
  track,
  currentId,
  readIds = [],
  headingRef,
  roomFrom = '78rem',
}: TrackNavProps) {
  const hasRoomBeside = useMediaQuery(`(min-width: ${roomFrom})`);
  const list = <PageList track={track} currentId={currentId} readIds={readIds} />;
  return (
    <nav className="track-nav" aria-label={`${track.name}, all ${track.noun}`}>
      {hasRoomBeside ? (
        <BesideText>
          <button
            type="button"
            className="track-nav__skip"
            onClick={() => headingRef.current?.focus()}
          >
            Skip the list
          </button>
          {list}
        </BesideText>
      ) : (
        <details>
          <summary>
            All {pageCount(track)} {track.noun}
          </summary>
          {list}
        </details>
      )}
    </nav>
  );
}

/** Scrolls by itself when the list is longer than the window, and starts at the page that's open. */
function BesideText({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = boxRef.current;
    const current = box?.querySelector<HTMLElement>('[aria-current]');
    // Not scrollIntoView, which would move the page as well.
    if (box && current) {
      box.scrollTop = current.offsetTop - (box.clientHeight - current.offsetHeight) / 2;
    }
  }, []);
  return (
    <div className="track-nav__box" ref={boxRef}>
      {children}
    </div>
  );
}

function PageList({
  track,
  currentId,
  readIds,
}: Required<Pick<TrackNavProps, 'track' | 'currentId' | 'readIds'>>) {
  return (
    <ul className="track-nav__groups">
      {track.groups.map(({ id: groupId, title: groupTitle, pages }) => (
        <li key={groupId}>
          <span className="track-nav__group">{groupTitle}</span>
          <ol>
            {pages.map(({ id, title, href }) => (
              <li key={id}>
                <a href={href} aria-current={id === currentId ? 'page' : undefined}>
                  <span>{title}</span>
                  {readIds.includes(id) && (
                    <span className="track-nav__read">
                      <span aria-hidden="true">✓</span>
                      <span className="visually-hidden">, read</span>
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
