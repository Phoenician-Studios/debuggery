import type { ReactNode } from 'react';

interface DecisionProps {
  name: string;
  about?: string;
  children: ReactNode;
}

/** One thing the player decides, with its fields or choices. */
export function Decision({ name, about, children }: DecisionProps) {
  return (
    <fieldset className="decision">
      <legend>{name}</legend>
      {about && <p>{about}</p>}
      {children}
    </fieldset>
  );
}

interface ChoiceProps {
  /** The same for every choice of one decision. */
  name: string;
  isChosen: boolean;
  onChoose: () => void;
  children: ReactNode;
}

export function Choice({ name, isChosen, onChoose, children }: ChoiceProps) {
  return (
    <label className="choice">
      <input type="radio" name={name} checked={isChosen} onChange={onChoose} />
      <span>{children}</span>
    </label>
  );
}

interface CostProps {
  /** Dollars. */
  cost: number;
  budget: number;
  /** What it pays for, such as "the evening". */
  period: string;
}

export function Cost({ cost, budget, period }: CostProps) {
  return (
    <p data-over={cost > budget}>
      <strong>${cost}</strong> for the {period}, of ${budget}
      {cost > budget && '. That’s over budget.'}
    </p>
  );
}
