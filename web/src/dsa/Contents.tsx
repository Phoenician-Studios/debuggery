import { useMediaQuery } from '../useMediaQuery.ts';

export const sectionHeadingId = (section: string) => `topic-${section}`;

interface ContentsProps {
  sections: readonly { id: string; title: string }[];
}

/** Links to the page's sections: beside the text when there's room, folded away when there isn't. */
export function Contents({ sections }: ContentsProps) {
  const hasRoomBeside = useMediaQuery('(min-width: 80rem)');
  const list = (
    <ul>
      {sections.map(({ id, title }) => (
        <li key={id}>
          <button type="button" className="text-button" onClick={() => goTo(id)}>
            {title}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <nav className="topic__contents" aria-label="On this page">
      {hasRoomBeside ? (
        <>
          <p>On this page</p>
          {list}
        </>
      ) : (
        <details>
          <summary>On this page</summary>
          {list}
        </details>
      )}
    </nav>
  );
}

/** A button does this instead of a link, because the address after the # says which page is open. */
function goTo(section: string): void {
  const heading = document.getElementById(sectionHeadingId(section));
  heading?.scrollIntoView();
  heading?.focus({ preventScroll: true });
}
