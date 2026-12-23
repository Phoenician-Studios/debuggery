import type { Stage } from './investigation.ts';

const steps: { stage: Stage; name: string; how: string }[] = [
  {
    stage: 'find-the-cause',
    name: 'Find the cause',
    how: 'Look through the evidence, then click the line of code that lets this happen.',
  },
  { stage: 'pick-the-fix', name: 'Pick a fix', how: 'Only one of them survives the hidden tests.' },
  {
    stage: 'prevent-it',
    name: 'Stop the next one',
    how: 'More than one answer is worth doing. Pick the one you’d do first.',
  },
];

/** The three steps, with the one the player is on. */
export function Steps({ stage }: { stage: Stage }) {
  const currentIndex =
    stage === 'resolved' ? steps.length : steps.findIndex((step) => step.stage === stage);
  return (
    <ol className="steps" aria-label="Steps">
      {steps.map(({ name, how }, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;
        return (
          <li key={name} data-done={isDone} aria-current={isCurrent ? 'step' : undefined}>
            <span className="steps__name">
              {name}
              {isDone && <span className="steps__done"> Done</span>}
            </span>
            {isCurrent && <span className="steps__how">{how}</span>}
          </li>
        );
      })}
    </ol>
  );
}
