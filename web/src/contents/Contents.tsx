import { useMediaQuery } from '../useMediaQuery.ts';
import { sectionHeadingId, type PageSection } from './sections.ts';
import { useCurrentSection } from './useCurrentSection.ts';
import './contents.css';

interface ContentsProps {
  sections: readonly PageSection[];
}

/** Links to the page's sections: beside the text when there's room, folded away when there isn't. */
export function Contents({ sections }: ContentsProps) {
  const hasRoomBeside = useMediaQuery('(min-width: 78rem)');
  return (
    <nav className="contents" aria-label="On this page">
      {hasRoomBeside ? (
        <>
          <p>On this page</p>
          <FollowingList sections={sections} />
        </>
      ) : (
        <details>
          <summary>On this page</summary>
          <SectionList sections={sections} currentId={null} />
        </details>
      )}
    </nav>
  );
}

/** Points out the section being read. Folded away, nobody would see that, so it isn't worked out. */
function FollowingList({ sections }: ContentsProps) {
  return <SectionList sections={sections} currentId={useCurrentSection(sections)} />;
}

function SectionList({ sections, currentId }: ContentsProps & { currentId: string | null }) {
  return (
    <ul>
      {sections.map(({ id, title }) => (
        <li key={id}>
          <button
            type="button"
            className="text-button"
            aria-current={id === currentId ? 'location' : undefined}
            onClick={() => goTo(id)}
          >
            {title}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** A button does this instead of a link, because the address after the # says which page is open. */
function goTo(section: string): void {
  const heading = document.getElementById(sectionHeadingId(section));
  heading?.scrollIntoView();
  heading?.focus({ preventScroll: true });
}
