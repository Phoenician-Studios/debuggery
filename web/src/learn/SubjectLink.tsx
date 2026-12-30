import { readingTime } from '../catalog/stages.ts';
import type { Depth } from '../subjects/depth.ts';
import { depthNames } from '../subjects/depthNames.ts';
import type { Subject, SubjectPage } from './categories.ts';
import { Constellation } from './Constellation.tsx';
import { startingPoint } from './startingPoint.ts';

interface SubjectLinkProps {
  subject: Subject;
  depth: Depth | undefined;
  readIds: readonly string[];
  /** False when the heading right above it already says the name. */
  isNamed?: boolean;
}

/** Opens the subject, at the part the reader asked for when it has one. */
export function SubjectLink({ subject, depth, readIds, isNamed = true }: SubjectLinkProps) {
  const { id, name, about, after, href, unit, pages } = subject;
  const start = depth && startingPoint(subject, depth, readIds);
  const shown = start?.pages ?? pages;
  // Only lessons can be marked as read so far.
  const isRead = (page: SubjectPage) => unit === 'lessons' && readIds.includes(page.id);
  const readCount = shown.filter(isRead).length;
  return (
    <a
      className="subject-link"
      data-faded={depth !== undefined && !start}
      href={start?.first.startHref ?? href}
    >
      <Constellation
        name={id}
        lit={pages.map(isRead)}
        dimmed={pages.map((page) => !shown.includes(page))}
      />
      <span className={isNamed ? 'subject-link__name' : 'visually-hidden'}>{name}</span>{' '}
      <span className="subject-link__about">{about}</span>{' '}
      {start && (
        <span className="subject-link__first">
          {readCount > 0 ? 'Next' : 'First'}: <strong>{start.first.title}</strong>{' '}
        </span>
      )}
      <span className="subject-link__meta">
        {depth && !start && `Nothing under ${depthNames[depth]} yet · `}
        {shown.length} {unit} · {readingTime(shown)}
        {readCount > 0 && ` · ${readCount} read`}
      </span>
      {after && <span className="subject-link__meta"> Builds on {after}</span>}
    </a>
  );
}
