export interface Step {
  name: string;
  how: string;
}

interface StepListProps {
  steps: readonly Step[];
  /** Counts from 0. Once every step is done, it's the number of steps. */
  currentIndex: number;
}

/** What there is to do, in order, with the step the player is on explained. */
export function StepList({ steps, currentIndex }: StepListProps) {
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
