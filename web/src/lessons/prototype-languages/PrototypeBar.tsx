import { useEffect } from 'react';
import { goTo, variantIds, variants, type Place } from './place.ts';

const screens = { variables: 'Variables', recursion: 'Recursion', list: 'Lesson list' } as const;
const screenIds = Object.keys(screens) as (keyof typeof screens)[];

/** Moves between the layouts. It isn't part of the design. */
export function PrototypeBar({ place }: { place: Place }) {
  const isLesson = place.screen !== 'list';
  const step = (by: number) => {
    const at = variantIds.indexOf(place.variant) + by + variantIds.length;
    goTo({ ...place, variant: variantIds[at % variantIds.length] ?? 'a' });
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const onKey = ({ key, target }: KeyboardEvent) => {
      if (!isLesson || (key !== 'ArrowLeft' && key !== 'ArrowRight')) return;
      if ((target as Element).closest('input, select, textarea, [contenteditable]')) return;
      step(key === 'ArrowLeft' ? -1 : 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  return (
    <aside className="prototype-bar" aria-label="Prototype controls">
      {isLesson && (
        <div className="prototype-bar__variant">
          <button type="button" aria-label="Previous layout" onClick={() => step(-1)}>
            ←
          </button>
          <span role="status">
            <b>{place.variant.toUpperCase()}</b> {variants[place.variant]}
          </span>
          <button type="button" aria-label="Next layout" onClick={() => step(1)}>
            →
          </button>
        </div>
      )}
      <div className="prototype-bar__screens">
        {screenIds.map((screen) => (
          <button
            key={screen}
            type="button"
            aria-pressed={screen === place.screen}
            onClick={() => {
              goTo({ ...place, screen });
              window.scrollTo(0, 0);
            }}
          >
            {screens[screen]}
          </button>
        ))}
      </div>
    </aside>
  );
}
