import { useEffect, useMemo, useReducer } from 'react';
import type { Recording } from '../levels/recording.ts';
import { CodeFile } from './CodeFile.tsx';
import { describeMove } from './feedback.ts';
import { FixChoices } from './FixChoices.tsx';
import { shuffleFixes } from './fixOrder.ts';
import { currentScore, newRound, playMove, type RoundAction, type RoundState } from './round.ts';
import { SolvedPanel } from './SolvedPanel.tsx';
import { levelListHref } from './useHashRoute.ts';

interface LevelScreenProps {
  level: Recording;
  onSolved: (levelId: string, score: number) => void;
}

const stageHints: Record<RoundState['stage'], string> = {
  'find-the-line':
    'Read the bug report and the code. Open Probes to see what the code really did, then click the line you think is wrong.',
  'pick-the-fix': 'You found the line. Pick the fix that actually solves it.',
  solved: '',
};

export function LevelScreen({ level, onSolved }: LevelScreenProps) {
  const [round, dispatch] = useReducer(
    (state: RoundState, action: RoundAction) => playMove(level, state, action),
    newRound,
  );
  const fixes = useMemo(() => shuffleFixes(level.fixes, level.id), [level]);
  const score = currentScore(round);

  useEffect(() => {
    if (round.stage === 'solved') onSolved(level.id, score);
    // Only the moment of solving matters; score and callbacks can't change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.stage]);

  return (
    <article className="level">
      <a className="back-link" href={levelListHref}>
        ← All bugs
      </a>
      <header className="level__header">
        <h1>{level.title}</h1>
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
          <p className="hint">{stageHints[round.stage]}</p>
          <p className="status-bar__score">Score if you solve it now: {score}</p>
        </div>
      )}
      <p role="status" className="feedback">
        {describeMove(round.moves.at(-1))}
      </p>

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

      {round.stage === 'pick-the-fix' && (
        <FixChoices
          fixes={fixes}
          rejectedFixIds={round.wrongFixIds}
          onChoose={(fixId) => dispatch({ type: 'choose-fix', fixId })}
        />
      )}
      {round.stage === 'solved' && <SolvedPanel level={level} score={score} moves={round.moves} />}
    </article>
  );
}
