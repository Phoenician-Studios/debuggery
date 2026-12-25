import { useEffect, useRef } from 'react';
import { CopyableText } from '../CopyableText.tsx';
import type { NextStop } from '../galaxy/nextStop.ts';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import { LateLessonLinks } from '../lessons/LateLessonLinks.tsx';
import type { LevelSummary, Recording } from '../levels/recording.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { Prose } from '../parts/Prose.tsx';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { BugAndFix } from './BugAndFix.tsx';
import { costsOf, currentScore, type RoundState } from './round.ts';
import { chargesFor, scoringRules, type RoundCosts } from './scoring.ts';
import { buildShareText, resultLine } from './shareText.ts';
import { galaxyHref, levelHref } from './useHashRoute.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';

interface SolvedPanelProps {
  level: Recording;
  round: RoundState;
  isScored: boolean;
  /** The first bug this player solved, which is when they hear about scores. */
  isFirstBug: boolean;
  next: NextStop<LevelSummary> | null;
  onScoredChange: (isScored: boolean) => void;
}

export function SolvedPanel({
  level,
  round,
  isScored,
  isFirstBug,
  next,
  onScoredChange,
}: SolvedPanelProps) {
  const { moves } = round;
  const score = currentScore(round);
  const levelUrl = new URL(levelHref(level.id), window.location.href).href;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // The fix that was just clicked is gone from the page, so hand focus to what replaced it.
    headingRef.current?.focus({ preventScroll: true });
    // On a phone the panel is below the bug report, so bring its top up, where the star is.
    headingRef.current?.closest('section')?.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <section className="solved" aria-labelledby="solved-heading">
      <header className="solved__header">
        <span className="solved__star">
          <StarGlyph
            difficulty={level.difficulty}
            isLit
            isPerfect={isScored && score === scoringRules.startingScore}
          />
        </span>
        <h2 id="solved-heading" ref={headingRef} tabIndex={-1}>
          {isScored ? `Solved, ${score}/100` : 'Solved'}
        </h2>
        {isScored ? (
          <Charges costs={costsOf(round)} />
        ) : (
          <p>{isFirstBug ? 'That’s your first bug.' : 'In practice, so there’s no score.'}</p>
        )}
      </header>

      <BugAndFix level={level} writtenFix={round.writtenFix} />
      <PartHeading kind="report" level={3}>
        Root cause
      </PartHeading>
      <Prose>{level.explanation}</Prose>
      <PartHeading kind="answer" level={3}>
        How to prevent it
      </PartHeading>
      <Prose>{level.bestPractice}</Prose>
      {level.pattern ? (
        <PatternNote label="Kind of bug" pattern={level.pattern} />
      ) : (
        <>
          <h3>Topics</h3>
          <p className="solved__topics">{level.topics.join(', ')}</p>
        </>
      )}
      <LateLessonLinks lessonIds={level.lessons} />

      <NextStopLink next={next} />
      {isFirstBug && next && (
        <p className="solved__new">
          From now on you can also play for a score. You start with {scoringRules.startingScore}{' '}
          points, and a wrong guess costs some.
        </p>
      )}
      {!isScored && next && (
        <a className="solved__aside" href={hrefOf(next)} onClick={() => onScoredChange(true)}>
          Or play the next one for a score
        </a>
      )}
      {isScored && (
        <CopyableText
          text={buildShareText({ levelTitle: level.title, levelUrl, score, moves })}
          preview={resultLine(moves, score)}
          label="Your result"
          copiedMessage="Copied. It doesn’t give away the answer."
        />
      )}
      <a className="solved__aside" href={feedbackHref(levelHref(level.id))}>
        Something wrong with this one?
      </a>
    </section>
  );
}

const hrefOf = ({ level }: NextStop<LevelSummary>) => levelHref(level.id);

/** Where the points went. */
function Charges({ costs }: { costs: RoundCosts }) {
  const charges = chargesFor(costs);
  if (charges.length === 0) return <p>Nothing inspected, no wrong guesses.</p>;
  const spent = charges.reduce((total, { points }) => total + points, 0);
  return (
    <p>
      {charges.map(({ what, points }) => `${what} −${points}`).join(' · ')}
      {spent > scoringRules.startingScore - scoringRules.minimumScore &&
        ` · Solving it is always worth ${scoringRules.minimumScore}`}
    </p>
  );
}

function NextStopLink({ next }: { next: NextStop<LevelSummary> | null }) {
  if (!next) return <p>You’ve solved every bug.</p>;
  if (next.kind === 'star') {
    return (
      <div className="solved__next">
        <a className="button" href={levelHref(next.level.id)}>
          Next bug: {next.level.title} →
        </a>
      </div>
    );
  }
  return (
    <>
      <p>You’ve solved every {next.finished.name} bug.</p>
      <div className="solved__next">
        <a className="button" href={galaxyHref(next.galaxy.id)}>
          Go to {next.galaxy.name} →
        </a>
      </div>
    </>
  );
}
