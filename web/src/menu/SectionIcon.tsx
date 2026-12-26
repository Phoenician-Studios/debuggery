import type { ReactNode } from 'react';
import type { SectionId } from '../addresses/place.ts';

/** The sections, and the two buttons in the menu that open more links. */
export type IconId = SectionId | 'practice' | 'more';

/** The drawing next to a section's name, always the same one. Pages can show it in color. */
export function SectionIcon({ section }: { section: IconId }) {
  return (
    <svg className="section-icon" data-section={section} viewBox="0 0 24 24" aria-hidden="true">
      {icons[section]}
    </svg>
  );
}

const icons: Record<IconId, ReactNode> = {
  // A prompt in a terminal, waiting for you.
  practice: <path d="M3.5 4.5h17v15h-17zM7 9l3 3-3 3M12.5 15h4" />,
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.25" />
      <circle cx="12" cy="12" r="1.25" />
      <circle cx="18.5" cy="12" r="1.25" />
    </>
  ),
  // A star, like the ones on the map.
  'bug-hunt': <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
  // The signal an incident sends out there.
  incidents: (
    <>
      <circle cx="12" cy="12" r="1.5" />
      <path d="M8 7.5a6.4 6.4 0 0 0 0 9M16 7.5a6.4 6.4 0 0 1 0 9M5 4.5a10.6 10.6 0 0 0 0 15M19 4.5a10.6 10.6 0 0 1 0 15" />
    </>
  ),
  // Boxes joined by lines, the way a system is drawn.
  labs: (
    <path d="M3.5 4.5h6v5h-6zM14.5 4.5h6v5h-6zM9 14.5h6v5H9zM9.5 7h5M6.5 9.5v3h11v-3M12 12.5v2" />
  ),
  learn: (
    <path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13.5c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5V20" />
  ),
  // Two versions of a file, with a line added and a line taken away.
  reviews: <path d="M4 4h16v16H4zM12 4v16M6.5 9h3M14.5 9h3M16 7.5v3M6.5 14h3M14.5 14h3" />,
  // Two people talking.
  interviews: <path d="M3.5 4.5h11v7.5H8l-2.5 2.5V12h-2zM17.5 9.5h3V17h-2v2.5L16 17H9.5v-2" />,
  // The brackets around code, with a line through them: a function to write.
  problems: <path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14" />,
  progress: <path d="M4 20V13M9.5 20V9M15 20v-6M20.5 20V4" />,
};
