import { useEffect, useRef } from 'react';
import { CopyableText } from '../CopyableText.tsx';
import type { NextStop } from '../galaxy/nextStop.ts';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import type { LevelSummary, Recording } from '../levels/recording.ts';
import { BugAndFix } from './BugAndFix.tsx';
import { costsOf, currentScore, type RoundState } from './round.ts';
import { chargesFor, scoringRules, type RoundCosts } from './scoring.ts';
import { buildShareText, resultLine } from './shareText.ts';
import { galaxyHref, levelHref } from './useHashRoute.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';

interface SolvedPanelProps {
  level: Recording;
  round: RoundState;
  next: NextStop<LevelSummary> | null;
}

export function SolvedPanel({ level, round, next }: SolvedPanelProps) {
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
            isPerfect={score === scoringRules.startingScore}
          />
        </span>
        <h2 id="solved-heading" ref={headingRef} tabIndex={-1}>
          Solved, {score}/100
        </h2>
        <Charges costs={costsOf(round)} />
      </header>

      <BugAndFix level={level} writtenFix={round.writtenFix} />
      <h3>What went wrong</h3>
      <p>{level.explanation}</p>
      <h3>Next time</h3>
      <p>{level.bestPractice}</p>

      <NextStopLink next={next} />
      <CopyableText
        text={buildShareText({ levelTitle: level.title, levelUrl, score, moves })}
        preview={resultLine(moves, score)}
        label="Your result"
        copiedMessage="Copied. It doesn’t give away the answer."
      />
      <p>
        <a className="solved__feedback" href={feedbackHref(levelHref(level.id))}>
          Something wrong with this one?
        </a>
      </p>
    </section>
  );
}

/** Where the points went. */
function Charges({ costs }: { costs: RoundCosts }) {
  const charges = chargesFor(costs);
  if (charges.length === 0) return <p>No Probes and no wrong guesses.</p>;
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
  if (!next) return <p>You’ve lit every star that’s open to you.</p>;
  if (next.kind === 'star') {
    return (
      <a className="button solved__next" href={levelHref(next.level.id)}>
        Next star: {next.level.title} →
      </a>
    );
  }
  return (
    <>
      <p>You’ve lit every star in this galaxy.</p>
      <a className="button solved__next" href={galaxyHref(next.galaxy.id)}>
        Go to {next.galaxy.name} →
      </a>
    </>
  );
}
