import { useId, useState } from 'react';
import {
  dailyMinutes,
  dayCounts,
  daysAsText,
  findJob,
  jobs,
  timeAsText,
  withJob,
  type PlanChoice,
} from './choice.ts';
import '../fields/fields.css';

interface PlanFormProps {
  initial: PlanChoice;
  onMake: (choice: PlanChoice) => void;
}

/** The four things a plan depends on. */
export function PlanForm({ initial, onMake }: PlanFormProps) {
  const [choice, setChoice] = useState(initial);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onMake(choice);
      }}
    >
      <p>
        You get a list for each day: what to read, what to solve and what to say out loud. The most
        important things come first. It’s for people who already work with the language or
        framework.
      </p>
      <Options
        legend="What kind of job is it?"
        options={jobs.map(({ id, name }) => ({ value: id, name }))}
        chosen={choice.job}
        onChoose={(job) => setChoice(withJob(choice, job))}
      />
      <Options
        legend="Which language or framework will they ask about?"
        options={findJob(choice.job).stacks.map(({ id, name }) => ({ value: id, name }))}
        chosen={choice.stack}
        onChoose={(stack) => setChoice({ ...choice, stack })}
      />
      <Options
        legend="How many days do you have?"
        options={dayCounts.map((days) => ({ value: days, name: daysAsText(days) }))}
        chosen={choice.days}
        onChoose={(days) => setChoice({ ...choice, days })}
      />
      <Options
        legend="How much time a day?"
        options={dailyMinutes.map((minutes) => ({ value: minutes, name: timeAsText(minutes) }))}
        chosen={choice.minutesPerDay}
        onChoose={(minutesPerDay) => setChoice({ ...choice, minutesPerDay })}
      />
      <button type="submit" className="button">
        Make the plan
      </button>
    </form>
  );
}

interface OptionsProps<Value> {
  legend: string;
  options: readonly { value: Value; name: string }[];
  chosen: Value;
  onChoose: (value: Value) => void;
}

function Options<Value extends string | number>(props: OptionsProps<Value>) {
  const { legend, options, chosen, onChoose } = props;
  const group = useId();
  return (
    <fieldset className="chips">
      <legend>{legend}</legend>
      {options.map(({ value, name }) => (
        <label key={value}>
          <input
            type="radio"
            className="visually-hidden"
            name={group}
            checked={value === chosen}
            onChange={() => onChoose(value)}
          />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
