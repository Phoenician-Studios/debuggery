import type { Suggestion } from './suggestion.ts';
import './whole-path-link.css';

/** The way from a page to the whole Path it's on, under the button that goes on with it. */
export function WholePathLink({ suggestion }: { suggestion: Suggestion | undefined }) {
  const whole = suggestion?.whole;
  return (
    whole && (
      <p className="whole-path">
        <a href={whole.href}>{whole.label}</a>
      </p>
    )
  );
}
