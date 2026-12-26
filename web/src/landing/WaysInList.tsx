import { SectionIcon } from '../menu/SectionIcon.tsx';
import { waysIn } from './waysIn.ts';

/** What else there is to do here, with the title of one thing in each section. */
export function WaysInList() {
  return (
    <nav className="ways" aria-labelledby="ways-heading">
      <h2 id="ways-heading">What else you can do here</h2>
      <ul>
        {waysIn.map(({ id, name, href, about, amount, example }) => (
          <li key={id}>
            <a href={href}>
              <SectionIcon section={id} />
              <span className="ways__name">{name}</span>
              <span className="ways__about">{about}</span>
              <span className="ways__example">“{example}”</span>
              <span className="ways__amount">{amount}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
