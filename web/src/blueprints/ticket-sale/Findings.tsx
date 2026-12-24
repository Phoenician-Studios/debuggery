import { PartHeading } from '../../parts/PartHeading.tsx';
import { lessonHref } from '../../practice/practiceRoute.ts';
import type { Guess } from './session.ts';
import type { WeakSpot } from './weakSpots.ts';
import { weakSpotWording } from './wording.ts';
import { clockTime } from './words.ts';

interface FindingsProps {
  weakSpots: readonly WeakSpot[];
  guess: Guess | null;
  /** Moves the replay to a moment, in seconds after the doors open. */
  onShow: (at: number) => void;
}

/** What broke in an evening. It points at the evidence and never at the repair. */
export function Findings({ weakSpots, guess, onShow }: FindingsProps) {
  const [first] = weakSpots;
  return (
    <section className="findings" aria-labelledby="findings-heading">
      <PartHeading kind="report" level={3} id="findings-heading">
        What broke, in order
      </PartHeading>
      {guess && (
        <p>
          You thought: {guess === 'nothing' ? 'nothing breaks' : nameOf(guess)}.{' '}
          {guess === (first?.id ?? 'nothing') && 'You were right.'}
        </p>
      )}
      {weakSpots.length === 0 ? (
        <p>Nothing broke.</p>
      ) : (
        <ol>
          {weakSpots.map(({ id, at }) => {
            const { name, finding, lesson } = weakSpotWording[id];
            return (
              <li key={id}>
                <strong>{name}</strong>, at{' '}
                <button type="button" className="text-button" onClick={() => onShow(at)}>
                  {clockTime(at)}
                </button>
                . {finding} <a href={lessonHref(lesson.id)}>Read about {lesson.name}</a>.
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function nameOf(id: WeakSpot['id']): string {
  const { name } = weakSpotWording[id];
  return name.charAt(0).toLowerCase() + name.slice(1);
}
