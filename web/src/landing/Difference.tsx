import type { ReactNode } from 'react';
import { levelHref } from '../bug-hunt/useHashRoute.ts';
import { ColoredText } from '../code/ColoredText.tsx';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { missPhrase } from '../miss/miss.ts';
import { sampleBug } from './sampleBug.ts';

/** What sets Debuggery apart, each point with something to show for it. */
export function Difference({ examples }: { examples: readonly LevelSummary[] }) {
  return (
    <section className="difference" aria-labelledby="difference-heading">
      <h2 id="difference-heading">{missPhrase}</h2>
      <p className="difference__intro">
        Most coding practice asks you to write something new. A lot of the job is working out why
        something that already exists doesn’t do what it should. That’s what you practice here.
      </p>

      <Point
        title="The bugs are ones people ship"
        text="An order that’s paid in full and still overdue. A search for cats that finds candles. You start with what someone noticed, the way you would at work, and there are no trick questions."
      >
        <ul className="difference__levels">
          {examples.map(({ id, title, difficulty }) => (
            <li key={id}>
              <a href={levelHref(id)}>
                <StarGlyph difficulty={difficulty} isLit />
                <span>{title}</span>
                <DifficultyLabel difficulty={difficulty} />
              </a>
            </li>
          ))}
        </ul>
      </Point>

      <Point
        title="We ran all of it"
        text="The values you see are the ones the code produced when we ran it. The wrong fixes look right, so we ran those too, and each one fails a test."
      >
        <ul className="difference__runs">
          {sampleBug.fixes.map(({ line, failure }, index) => (
            <li key={index} data-passed={failure === null}>
              <code>
                <ColoredText line={line} />
              </code>
              <span>
                <strong>{failure === null ? 'Pass' : 'Fail'}</strong>{' '}
                {failure ?? 'The tenth coffee is free, and so is the eleventh.'}
              </span>
            </li>
          ))}
        </ul>
      </Point>

      <Point
        title="You find out why"
        text="Solving a bug shows you what went wrong and what to do differently next time."
      >
        <dl className="difference__why">
          <dt>What went wrong</dt>
          <dd>The check asks for more than ten stamps, so it skips the tenth.</dd>
          <dt>Next time</dt>
          <dd>Try the exact number where things should change, and the ones on either side.</dd>
        </dl>
      </Point>
    </section>
  );
}

interface PointProps {
  title: string;
  text: string;
  children: ReactNode;
}

function Point({ title, text, children }: PointProps) {
  return (
    <div className="difference__point">
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
