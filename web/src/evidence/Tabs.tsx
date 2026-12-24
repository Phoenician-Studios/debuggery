import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import './evidence.css';

export interface Tab<Id extends string> {
  id: Id;
  name: string;
  /** How much of what the player is after is in here, such as 3 mentions of a name. */
  count?: { value: number; of: string } | undefined;
  content: ReactNode;
}

interface TabsProps<Id extends string> {
  /** Names the set of tabs for screen readers. */
  label: string;
  tabs: readonly Tab<Id>[];
  current: Id;
  onChange: (id: Id) => void;
}

/** Tabs with arrow-key support. Every panel stays on the page, so nothing in it is forgotten. */
export function Tabs<Id extends string>({ label, tabs, current, onChange }: TabsProps<Id>) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  function moveFocus(event: KeyboardEvent) {
    const index = tabs.findIndex(({ id }) => id === current);
    const target = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    const tab = target === undefined ? undefined : tabs[target];
    if (!tab) return;
    event.preventDefault();
    onChange(tab.id);
    listRef.current?.querySelectorAll<HTMLElement>('[role=tab]')[tabs.indexOf(tab)]?.focus();
  }

  return (
    <div className="tabs">
      <div
        className="tabs__list"
        role="tablist"
        aria-label={label}
        ref={listRef}
        onKeyDown={moveFocus}
      >
        {tabs.map(({ id, name, count }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${baseId}-${id}-tab`}
            aria-controls={`${baseId}-${id}-panel`}
            aria-selected={id === current}
            tabIndex={id === current ? 0 : -1}
            onClick={() => onChange(id)}
          >
            {name}
            {count && (
              <>
                {' '}
                <span className="tabs__count" data-none={count.value === 0}>
                  {count.value} <span className="visually-hidden">{count.of}</span>
                </span>
              </>
            )}
          </button>
        ))}
      </div>
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          className="tabs__panel"
          role="tabpanel"
          id={`${baseId}-${id}-panel`}
          aria-labelledby={`${baseId}-${id}-tab`}
          hidden={id !== current}
        >
          {content}
        </div>
      ))}
    </div>
  );
}
