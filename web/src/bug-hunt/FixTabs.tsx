import { useRef, type KeyboardEvent, type ReactNode } from 'react';

const tabs = [
  { key: 'write', label: 'Write the fix' },
  { key: 'pick', label: 'Pick a fix' },
] as const;
export type FixTab = (typeof tabs)[number]['key'];

interface FixTabsProps {
  /** Ties the tabs to their panels, which are in different parts of the page. */
  id: string;
  selected: FixTab;
  onSelect: (tab: FixTab) => void;
}

/**
 * Two tabs, following the WAI-ARIA tabs pattern: Tab reaches the selected one, arrow keys,
 * Home and End move between them.
 */
export function FixTabs({ id, selected, onSelect }: FixTabsProps) {
  const tabRefs = useRef<Partial<Record<FixTab, HTMLButtonElement | null>>>({});

  function select(index: number) {
    const tab = tabs[(index + tabs.length) % tabs.length];
    if (!tab) return;
    onSelect(tab.key);
    tabRefs.current[tab.key]?.focus();
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }

  return (
    <div role="tablist" aria-label="Ways to fix it" className="fix-tabs">
      {tabs.map(({ key, label }, index) => (
        <button
          key={key}
          ref={(element) => {
            tabRefs.current[key] = element;
          }}
          type="button"
          role="tab"
          id={`${id}-${key}-tab`}
          aria-selected={selected === key}
          aria-controls={`${id}-${key}-panel`}
          tabIndex={selected === key ? 0 : -1}
          className="fix-tabs__tab"
          onClick={() => onSelect(key)}
          onKeyDown={(event) => onKeyDown(event, index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

interface FixTabPanelProps extends Pick<FixTabsProps, 'id' | 'selected'> {
  tab: FixTab;
  children: ReactNode;
}

/** Stays mounted while the other one is open, so code written in it survives. */
export function FixTabPanel({ id, tab, selected, children }: FixTabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={`${id}-${tab}-panel`}
      aria-labelledby={`${id}-${tab}-tab`}
      hidden={selected !== tab}
      className="fix-tabs__panel"
    >
      {children}
    </div>
  );
}
