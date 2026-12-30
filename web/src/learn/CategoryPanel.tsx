import { topicsHref } from '../addresses/hrefs.ts';
import { findLanguage, languageIds } from '../languages/languages.ts';
import type { Depth } from '../subjects/depth.ts';
import type { Category } from './categories.ts';
import { PageLinks } from './PageLinks.tsx';
import { sortForDepth } from './startingPoint.ts';
import { SubjectLink } from './SubjectLink.tsx';

interface CategoryPanelProps {
  category: Category;
  depth: Depth | undefined;
  readIds: readonly string[];
}

/** One category, with everything in it a click away. */
export function CategoryPanel({ category, depth, readIds }: CategoryPanelProps) {
  const { id, name, color, main, groups } = category;
  const headingId = `category-${id}`;
  const about = { depth, readIds };
  return (
    <section
      className="category"
      data-category={id}
      style={{ '--category': color }}
      aria-labelledby={headingId}
    >
      <h2 id={headingId}>{name}</h2>
      {main && <SubjectLink subject={main} isNamed={false} {...about} />}
      {category.subjects.length > 0 && (
        <ul className="category__subjects">
          {sortForDepth(category, depth).map((subject) => (
            <li key={subject.id}>
              <SubjectLink subject={subject} {...about} />
              {subject.topicsIn && (
                <a className="category__topics" href={topicsHref('dsa', subject.topicsIn)}>
                  Data structures in {findLanguage(subject.topicsIn).name}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      <PageLinks groups={groups} depth={depth} />
      {id === 'dsa' && <TopicsByLanguage />}
    </section>
  );
}

function TopicsByLanguage() {
  return (
    <p className="category__languages">
      All of them in{' '}
      {languageIds.map((id, index) => (
        <span key={id}>
          {index > 0 && (index === languageIds.length - 1 ? ' or ' : ', ')}
          <a href={topicsHref('dsa', id)}>{findLanguage(id).name}</a>
        </span>
      ))}
    </p>
  );
}
