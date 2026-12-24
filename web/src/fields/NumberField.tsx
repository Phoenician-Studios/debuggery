import { useId, useState } from 'react';
import './fields.css';

interface NumberFieldProps {
  label: string;
  /** Read out after the label, such as "seconds". */
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** A whole number within a range. The last valid one counts while someone is still typing. */
export function NumberField({ label, unit, value, min, max, onChange }: NumberFieldProps) {
  const id = useId();
  const [typed, setTyped] = useState<string | null>(null);
  const isValid = typed === null || isWithin(typed, min, max);

  return (
    <span className="number-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={typed ?? value}
        aria-describedby={`${id}-range`}
        aria-invalid={!isValid}
        onChange={(event) => {
          const text = event.target.value;
          setTyped(text);
          if (isWithin(text, min, max)) onChange(Number(text));
        }}
        onBlur={() => setTyped(null)}
      />
      <span id={`${id}-range`} className="number-field__range">
        {unit}, {min.toLocaleString('en-US')} to {max.toLocaleString('en-US')}
      </span>
    </span>
  );
}

function isWithin(text: string, min: number, max: number): boolean {
  const number = Number(text);
  return text.trim() !== '' && Number.isInteger(number) && number >= min && number <= max;
}
