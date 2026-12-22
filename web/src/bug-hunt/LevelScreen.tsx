import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { NextStop } from '../galaxy/nextStop.ts';
import type { Recording } from '../levels/recording.ts';
import { CodeFile } from './CodeFile.tsx';
import { describeMove } from './feedback.ts';
import { FixChoices } from './FixChoices.tsx';
import { shuffleFixes } from './fixOrder.ts';
import { currentScore, newRound, playMove, type RoundAction, type RoundState } from './round.ts';
import { SolvedPanel } from './SolvedPanel.tsx';

interface LevelScreenProps {
  level: Recording;
  /** The colour of this Level's star on the map. */
  starColor: string | undefined;
  wayBack: { name: string; href: string };
  /** Where the solved panel sends the player, or null when nothing is left. */
  next: NextStop<Recording> | null;
  onSolved: (levelId: string, score: number) => void;
}

const stageHints: Record<RoundState['stage'], string> = {
  'find-the-line':
    'Read the bug report and the code. Open Probes to see what the code really did, then click the line you think is wrong.',
  'pick-the-fix': 'You found the line. Pick the fix that actually solves it.',
  solved: '',
};

export function LevelScreen({ level, starColor, wayBack, next, onSolved }: LevelScreenProps) {
  const [round, dispatch] = useReducer(
    (state: RoundState, action: RoundAction) => playMove(level, state, action),
    newRound,
  );
  const fixes = useMemo(() => shuffleFixes(level.fixes, level.id), [level]);
  const score = currentScore(round);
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
    <article className="level" style={starColor ? { '--star': starColor } : undefined}>
      <div className="level__briefing">
        <a className="back-link" href={wayBack.href}>
          ← {wayBack.name}
        </a>
        <header className="level__header">
          <h1 ref={headingRef} tabIndex={-1}>
            {level.title}
          </h1>
          <p className="level__meta">
            {level.stack} · {level.difficulty} · {level.topics.join(', ')}
          </p>
        </header>

        <section className="bug-report" aria-labelledby="bug-report-heading">
          <h2 id="bug-report-heading">Bug report</h2>
          <blockquote>{level.bugReport}</blockquote>
        </section>

        {round.stage !== 'solved' && (
          <div className="status-bar">
            <p className="status-bar__score">
              Score if you solve it now: <strong>{score}</strong>
            </p>
            <p className="hint">{stageHints[round.stage]}</p>
          </div>
        )}
        <p role="status" className="feedback">
          {describeMove(round.moves.at(-1))}
        </p>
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
