import { useEffect, useMemo, useReducer, useRef } from 'react';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { NextStop } from '../galaxy/nextStop.ts';
import type { LevelSummary, Recording } from '../levels/recording.ts';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { CodeFile } from './CodeFile.tsx';
import { comfortAfter, describeMove } from './feedback.ts';
import { FixChoices } from './FixChoices.tsx';
import { shuffleFixes } from './fixOrder.ts';
import { currentScore, newRound, playMove, type RoundAction, type RoundState } from './round.ts';
import { SolvedPanel } from './SolvedPanel.tsx';

export interface LevelScreenProps {
  level: Recording;
  wayBack: { name: string; href: string };
  /** Where the solved panel sends the player, or null when nothing is left. */
  next: NextStop<LevelSummary> | null;
  onSolved: (levelId: string, score: number) => void;
}

const huntingHint =
  'Read the bug report and the code, then click the line with the bug. Probes show what happened when the code ran.';

export function LevelScreen({ level, wayBack, next, onSolved }: LevelScreenProps) {
  const [round, dispatch] = useReducer(
    (state: RoundState, action: RoundAction) => playMove(level, state, action),
    newRound,
  );
  const fixes = useMemo(() => shuffleFixes(level.fixes, level.id), [level]);
  const score = currentScore(round);
  const comfort = comfortAfter(round.moves, {
    hasUnopenedProbes: round.openedProbeIds.length < level.probes.length,
  });
  const isPlaying = round.stage !== 'solved';
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Arriving from the map replaces the whole screen, so start at the top of the new one.
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (round.stage === 'solved') onSolved(level.id, score);
    // Only the moment of solving matters; score and callbacks can't change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.stage]);

  return (
    <article className="level" style={{ '--star': difficultyColors[level.difficulty] }}>
      <div className="level__briefing">
        <a className="back-link" href={wayBack.href}>
          ← {wayBack.name}
        </a>
        <header className="level__header">
          <h1 ref={headingRef} tabIndex={-1}>
            {level.title}
          </h1>
          <p className="level__meta">
            {level.stack} · <DifficultyLabel difficulty={level.difficulty} /> ·{' '}
            {level.topics.join(', ')}
          </p>
        </header>

        <section className="bug-report" aria-labelledby="bug-report-heading">
          <h2 id="bug-report-heading">Bug report</h2>
          <blockquote>{level.bugReport}</blockquote>
        </section>

        {round.stage === 'find-the-line' && <p className="hint level__hint">{huntingHint}</p>}
        <div className={isPlaying ? 'status-bar status-bar--pinned' : 'status-bar'}>
          {isPlaying && (
            <p className="status-bar__score">
              Score if you solve it now: <strong>{score}</strong>
            </p>
          )}
          <p role="status" className="feedback">
            {/* A new element per move, so two wrong lines in a row are shown and announced twice. */}
            <span key={round.moves.length} className="feedback__message">
              {comfort && <MissPhrase />}
              {describeMove(round.moves.at(-1))}
              {comfort && <span className="feedback__comfort"> {comfort}</span>}
            </span>
          </p>
        </div>
      </div>

      <div className="level__work">
        {round.stage === 'solved' && (
          <SolvedPanel level={level} score={score} moves={round.moves} next={next} />
        )}
        {round.stage === 'pick-the-fix' && (
          <FixChoices
            fixes={fixes}
            rejectedFixIds={round.wrongFixIds}
            onChoose={(fixId) => dispatch({ type: 'choose-fix', fixId })}
          />
        )}
        {level.files.map((file) => (
          <CodeFile
            key={file.path}
            file={file}
            probes={level.probes.filter((probe) => probe.file === file.path)}
            round={round}
            fault={level.fault}
            onMove={dispatch}
          />
        ))}
      </div>
    </article>
  );
}
