import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { sections } from '../menu/places.ts';
import { SectionIcon, type IconId } from '../menu/SectionIcon.tsx';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';

interface WayIn {
  id: IconId;
  about: string;
  amount: string;
}

const waysIn: readonly WayIn[] = [
  {
    id: 'bug-hunt',
    about: 'Find the line that causes a bug, understand it and fix it.',
    amount: `${levels.length} bugs, easy to hard`,
  },
  {
    id: 'incidents',
    about: 'Investigate a production failure with its logs, database, deploys and code.',
    amount: `${incidents.length} incidents, from ${Math.min(...incidents.map(({ minutes }) => minutes))} minutes`,
  },
  {
    id: 'labs',
    about: 'Change how a system is built, put it under load and see what breaks.',
    amount: `${blueprints.length} labs, from ${Math.min(...blueprints.map(({ minutes }) => minutes))} minutes`,
  },
  {
    id: 'learn',
    about: 'Read a short lesson, then write the code yourself.',
    amount: `Lessons and ${problems.length} problems`,
  },
  {
    id: 'reviews',
    about: 'Read a pull request, comment on it and say what you’d change.',
    amount: `${reviews.length} pull request, about ${reviews[0]?.minutes} minutes`,
  },
];

const reviewDoor = { name: 'Code review', href: reviewsHref };

/** What there is to do here, the way the menu names it. Code reviews are in Bug Hunt. */
export function WaysIn() {
  return (
    <nav className="ways" aria-label="What you can do here">
      <ul>
        {waysIn.map(({ id, about, amount }) => {
          const place = id === 'reviews' ? reviewDoor : sections.find((each) => each.id === id);
          return (
            <li key={id}>
              <a href={place?.href}>
                <SectionIcon section={id} />
                <span className="ways__name">{place?.name}</span>
                <span className="ways__about">{about}</span>
                <span className="ways__amount">{amount}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
