import type { Count } from './shares.ts';
import { isStarted, type SkillProgress } from './skillProgress.ts';

/** What the player has practiced and read, by skill. Nothing before they've started one. */
export function SkillList({ skills }: { skills: readonly SkillProgress[] }) {
  const started = skills.filter(isStarted);
  const notStarted = skills.filter((skill) => !isStarted(skill));
  if (started.length === 0) return null;
  return (
    <section aria-labelledby="skills-heading">
      <h2 id="skills-heading">Skills</h2>
      <ul className="skill-ledger">
        {started.map(({ id, name, practice, reading, suggestion }) => (
          <li key={id}>
            <h3>{name}</h3>
            <CountBar kind="practice" count={practice} done="practiced" />
            <CountBar kind="reading" count={reading} done="read" />
            {suggestion && (
              <p className="skill-ledger__tip">
                Not practiced yet. <a href={suggestion.href}>{suggestion.title}</a>
              </p>
            )}
          </li>
        ))}
      </ul>
      {notStarted.length > 0 && (
        <p className="skill-ledger__rest">
          Not started: {notStarted.map(({ name }) => name).join(', ')}.
        </p>
      )}
    </section>
  );
}

interface CountBarProps {
  kind: 'practice' | 'reading';
  count: Count;
  done: string;
}

function CountBar({ kind, count: { done: doneCount, total }, done }: CountBarProps) {
  if (total === 0) return <p className="skill-ledger__bar">Nothing to practice on yet</p>;
  return (
    <p className="skill-ledger__bar" data-kind={kind}>
      {doneCount} of {total} {done}
      <span aria-hidden="true">
        <span style={{ width: `${(doneCount / total) * 100}%` }} />
      </span>
    </p>
  );
}
