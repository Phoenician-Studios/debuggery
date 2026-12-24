import { useId, useState } from 'react';
import { skillOf, skills } from '../concepts/skills.ts';
import { difficulties } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { languages, progressChoices, timeLimits, type LevelFilters } from './filters.ts';

interface FilterBarProps {
  levels: readonly LevelSummary[];
  filters: LevelFilters;
  onChange: (changes: Partial<LevelFilters>) => void;
}

export function FilterBar({ levels, filters, onChange }: FilterBarProps) {
  const searchId = useId();
  // A phone keeps the menus folded away, so the list isn't pushed off the screen.
  const [isOpen, setIsOpen] = useState(false);
  const { search, ...picked } = filters;
  const pickedCount = Object.values(picked).filter(Boolean).length;
  // A choice that no Level has would only ever lead to an empty list.
  const taughtSkills = new Set(levels.map(skillOf));
  return (
    <search className="level-filters" data-open={isOpen}>
      <div className="level-filters__search">
        <label htmlFor={searchId}>Search</label>
        <input
          id={searchId}
          type="search"
          value={search}
          autoComplete="off"
          placeholder="cart, dates, race condition"
          onChange={(event) => onChange({ search: event.target.value })}
        />
      </div>
      <button
        type="button"
        className="button button--quiet level-filters__toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        Filters{pickedCount > 0 && ` (${pickedCount})`}
      </button>
      <Choice
        label="Language"
        value={filters.language}
        options={entriesOf(languages)}
        onChange={(language) => onChange({ language })}
      />
      <Choice
        label="Difficulty"
        value={filters.difficulty}
        options={difficulties.map((each) => [each, each[0]?.toUpperCase() + each.slice(1)])}
        onChange={(difficulty) => onChange({ difficulty })}
      />
      <Choice
        label="Skill"
        value={filters.skill}
        options={entriesOf(skills).filter(([id]) => taughtSkills.has(id))}
        onChange={(skill) => onChange({ skill })}
      />
      <Choice
        label="Time"
        value={filters.minutes}
        options={timeLimits.map((limit) => [limit, `Up to ${limit} min`])}
        onChange={(minutes) => onChange({ minutes })}
      />
      <Choice
        label="Progress"
        value={filters.progress}
        options={entriesOf(progressChoices)}
        onChange={(progress) => onChange({ progress })}
      />
    </search>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  value: T | undefined;
  options: readonly (readonly [id: T, name: string])[];
  onChange: (value: T | undefined) => void;
}

function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  const id = useId();
  return (
    <div className="level-filters__choice" data-filter={label} data-chosen={value !== undefined}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(event) => onChange(options.find(([each]) => each === event.target.value)?.[0])}
      >
        <option value="">Any</option>
        {options.map(([each, name]) => (
          <option key={each} value={each}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

function entriesOf<K extends string>(names: Record<K, string>): [K, string][] {
  return Object.entries(names) as [K, string][];
}
