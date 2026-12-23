import { usePageHeading } from '../practice/usePageHeading.ts';
import { Constellation } from './Constellation.tsx';
import { shelves, type Subject } from './shelves.ts';
import { readingTime } from './stages.ts';

/** Everything there is to read, one card for each subject. */
export function LearnScreen({ readIds }: { readIds: readonly string[] }) {
  const headingRef = usePageHeading();
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>Short lessons, each about one idea. Every example shows what it prints.</p>
      {shelves.map(({ name, subjects }) => (
        <section key={name}>
          <h2>{name}</h2>
          <ul className="learn__subjects">
            {subjects.map((subject) => (
              <li key={subject.id}>
                <SubjectCard subject={subject} readIds={readIds} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function SubjectCard({ subject, readIds }: { subject: Subject; readIds: readonly string[] }) {
  const { id, name, about, href, unit, pages } = subject;
  // Only lessons can be marked as read so far.
  const isRead = pages.map((page) => unit === 'lessons' && readIds.includes(page.id));
  const readCount = isRead.filter(Boolean).length;
  return (
    <a className="subject-card" href={href}>
      <Constellation name={id} lit={isRead} />
      <span className="subject-card__name">{name}</span>
      <span>{about}</span>
      <span className="subject-card__meta">
        {pages.length} {unit} · {readingTime(pages)}
        {readCount > 0 && ` · ${readCount} read`}
      </span>
    </a>
  );
}
