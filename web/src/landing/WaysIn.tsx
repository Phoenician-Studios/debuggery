import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { incidents } from '../incidents/catalog.ts';
import { sections } from '../menu/places.ts';
import { SectionIcon, type IconId } from '../menu/SectionIcon.tsx';
import { interviewPracticeHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';

interface WayIn {
  id: IconId;
  name: string;
  href: string;
  about: string;
  amount: string;
}

const [bugHunt, incidentList, labs, learn] = sections;

const waysIn: readonly WayIn[] = [
  {
    ...bugHunt,
    about: 'Find the line that causes a bug, understand it and fix it.',
    amount: `${levels.length} bugs, easy to hard`,
  },
  {
    ...incidentList,
    about: 'Investigate a production failure with its logs, database, deploys and code.',
    amount: `${incidents.length} incidents, from ${Math.min(...incidents.map(({ minutes }) => minutes))} minutes`,
  },
  {
    ...labs,
    about: 'Change how a system is built, put it under load and see what breaks.',
    amount: `${blueprints.length} labs, from ${Math.min(...blueprints.map(({ minutes }) => minutes))} minutes`,
  },
  {
    ...learn,
    about: 'Read a short lesson, then write the code yourself.',
    amount: `Lessons and ${problems.length} problems`,
  },
  {
    id: 'reviews',
    name: 'Code review',
    href: reviewsHref,
    about: 'Read a pull request, comment on it and say what you’d change.',
    amount: `${reviews.length} pull requests, from ${Math.min(...reviews.map(({ minutes }) => minutes))} minutes`,
  },
  {
    id: 'interviews',
    name: 'Interview practice',
    href: interviewPracticeHref,
    about: 'Answer interview questions out loud, and compare with the points a good answer covers.',
    amount: 'By subject, one at a time',
  },
];

/** What there is to do here: the menu's sections, code reviews and Interview practice. */
export function WaysIn() {
  return (
    <nav className="ways" aria-label="What you can do here">
      <ul>
        {waysIn.map(({ id, name, href, about, amount }) => (
          <li key={id}>
            <a href={href}>
              <SectionIcon section={id} />
              <span className="ways__name">{name}</span>
              <span className="ways__about">{about}</span>
              <span className="ways__amount">{amount}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
