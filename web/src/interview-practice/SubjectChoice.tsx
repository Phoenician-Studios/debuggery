import { subjectName, subjects } from '../catalog/questions.ts';
import type { QuestionSubject } from '../catalog/practiceQuestion.ts';
import '../fields/fields.css';

interface SubjectChoiceProps {
  /** None means every subject. */
  chosen: readonly QuestionSubject[];
  onChange: (chosen: QuestionSubject[]) => void;
}

/** Checkboxes for what to be asked about. "All subjects" is checked while nothing else is. */
export function SubjectChoice({ chosen, onChange }: SubjectChoiceProps) {
  const toggle = (subject: QuestionSubject) =>
    onChange(subjects.filter((id) => chosen.includes(id) !== (id === subject)));
  return (
    <fieldset className="chips">
      <legend>What to ask about</legend>
      <Choice name="All subjects" isChecked={chosen.length === 0} onToggle={() => onChange([])} />
      {subjects.map((subject) => (
        <Choice
          key={subject}
          name={subjectName(subject)}
          isChecked={chosen.includes(subject)}
          onToggle={() => toggle(subject)}
        />
      ))}
    </fieldset>
  );
}

interface ChoiceProps {
  name: string;
  isChecked: boolean;
  onToggle: () => void;
}

function Choice({ name, isChecked, onToggle }: ChoiceProps) {
  return (
    <label>
      <input type="checkbox" className="visually-hidden" checked={isChecked} onChange={onToggle} />
      {name}
    </label>
  );
}
