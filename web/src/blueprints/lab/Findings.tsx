import { PartHeading } from '../../parts/PartHeading.tsx';
import { lessonHref } from '../../practice/practiceRoute.ts';
import type { WeakSpotWording } from './lab.ts';
import type { WeakSpot } from './report.ts';
import { nothing, type Guess } from './session.ts';

interface FindingsProps {
  wording: readonly WeakSpotWording[];
  weakSpots: readonly WeakSpot[];
  guess: Guess | null;
  clockTime: (seconds: number) => string;
  /** Moves the replay to a moment, in seconds after the start. */
  onShow: (at: number) => void;
}

/** What broke in a rush. It points at the evidence and never at the repair. */
export function Findings({ wording, weakSpots, guess, clockTime, onShow }: FindingsProps) {
  const [first] = weakSpots;
  const guessed = wording.find(({ id }) => id === guess);
  return (
    <section className="findings" aria-labelledby="findings-heading">
      <PartHeading kind="report" level={3} id="findings-heading">
        What broke, in order
      </PartHeading>
      {guess && (
        <p>
          You thought: {guessed ? inSentence(guessed.name) : 'nothing breaks'}.{' '}
          {guess === (first?.id ?? nothing) && 'You were right.'}
        </p>
      )}
      {weakSpots.length === 0 ? (
        <p>Nothing broke.</p>
      ) : (
        <ol>
          {weakSpots.map(({ id, at }) => {
            const words = wording.find((spot) => spot.id === id);
            if (!words) return null;
            const { name, term, finding, lesson } = words;
            return (
              <li key={id}>
                <strong>{name}</strong>, at{' '}
                <button
                  type="button"
                  className="text-button"
                  aria-label={`Show ${clockTime(at)} in the replay`}
                  onClick={() => onShow(at)}
                >
                  {clockTime(at)}
                </button>
                .{' '}
                {term && (
                  <>
                    This is called <strong>{term}</strong>.{' '}
                  </>
                )}
                {finding} <a href={lessonHref(lesson.id)}>Read about {lesson.name}</a>.
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function inSentence(name: string): string {
  return name.charAt(0).toLowerCase() + name.slice(1);
}
