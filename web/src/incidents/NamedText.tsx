import type { Following } from './following.ts';
import { splitAtNames } from './names.ts';

/**
 * Text from the evidence in which names can be clicked. They're left out of the tab order, because
 * there can be hundreds. The list in FollowBar does the same with a keyboard.
 */
export function NamedText({ text, following }: { text: string; following: Following }) {
  const { names, current, toggle } = following;
  return splitAtNames(text, names).map((part, index) =>
    part.isName ? (
      <button
        key={index}
        type="button"
        className="name"
        tabIndex={-1}
        aria-pressed={part.text === current}
        onClick={() => toggle(part.text)}
      >
        {part.text}
      </button>
    ) : (
      part.text
    ),
  );
}
