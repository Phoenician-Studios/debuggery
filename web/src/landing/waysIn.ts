import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import type { IconId } from '../menu/SectionIcon.tsx';
import { menuSections, practiceSections } from '../menu/sections.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';

export interface WayIn {
  id: IconId;
  name: string;
  href: string;
  about: string;
  amount: string;
  /** The title of something in it. Titles describe a symptom or a task, so none gives a cause away. */
  example: string;
}

const [bugHunt, incidentList, codeReview, problemList, labs] = practiceSections;
const [learn, interviewPractice] = menuSections;

/** Every section with something to do, in the menu's order. */
export const waysIn: readonly WayIn[] = [
  {
    ...bugHunt,
    about: 'Find the line that causes a bug, understand it and fix it.',
    amount: `${levels.length} bugs`,
    example: 'The products nobody could find',
  },
  {
    ...incidentList,
    about: 'Investigate a production failure with its logs, database, deploys and code.',
    amount: `${incidents.length} incidents`,
    example: 'A customer gets charged twice',
  },
  {
    ...codeReview,
    about: 'Read a pull request, comment on it and say what you’d change.',
    amount: `${reviews.length} pull requests`,
    example: 'Let members renew a loan online',
  },
  {
    ...problemList,
    about: 'Write a function that passes its tests, in TypeScript, or a query in SQL.',
    amount: `${problems.length} problems`,
    example: 'Turn many lookups into one request',
  },
  {
    ...labs,
    about: 'Change how a system is built, put it under load and see what breaks.',
    amount: `${blueprints.length} labs`,
    example: 'Sell 1,500 tickets to 20,000 people',
  },
  {
    ...learn,
    about: 'Read short lessons, each about one idea, with examples.',
    amount: 'From the basics to advanced',
    example: 'The event loop',
  },
  {
    ...interviewPractice,
    about: 'Answer questions out loud, or make a plan for the days until your interview.',
    amount: 'By subject',
    example: 'Design a news feed',
  },
];
