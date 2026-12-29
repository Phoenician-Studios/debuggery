import { blueprints } from '../catalog/blueprints.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { blueprintHref } from '../addresses/hrefs.ts';
import '../lesson-links/lesson-links.css';

/** Leads from an incident to the lab where the player designs a system like it. */
export function LabLink({ id }: { id: string }) {
  const lab = blueprints.find((each) => each.id === id);
  if (!lab) return null;
  return (
    <>
      <PartHeading kind="task" level={3}>
        Design one yourself
      </PartHeading>
      <ul className="onward">
        <li>
          <a href={blueprintHref(lab.id)}>{lab.title}</a>
          <span>Lab · {lab.minutes} min</span>
        </li>
      </ul>
    </>
  );
}
