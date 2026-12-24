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
