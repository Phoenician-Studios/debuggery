import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const tabs = [
  { key: 'write', label: 'Write the fix' },
  { key: 'pick', label: 'Pick a fix' },
] as const;
export type FixTab = (typeof tabs)[number]['key'];

interface FixTabsProps extends Record<FixTab, ReactNode> {
  initial: FixTab;
  onSelect: (tab: FixTab) => void;
}

/**
 * Two tabs, following the WAI-ARIA tabs pattern: Tab reaches the selected one, arrow keys,
 * Home and End move between them. Both panels stay mounted, so code written in one survives a
 * look at the other.
 */
export function FixTabs({ initial, onSelect, ...panels }: FixTabsProps) {
  const [selected, setSelectedTab] = useState<FixTab>(initial);
  const setSelected = (tab: FixTab) => {
    setSelectedTab(tab);
    onSelect(tab);
  };
  const tabRefs = useRef<Partial<Record<FixTab, HTMLButtonElement | null>>>({});
  const id = useId();

  function select(index: number) {
    const tab = tabs[(index + tabs.length) % tabs.length];
    if (!tab) return;
    setSelected(tab.key);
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
    <div className="fix-tabs">
      <div role="tablist" aria-label="Ways to fix it" className="fix-tabs__list">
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
            onClick={() => setSelected(key)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ key }) => (
        <div
          key={key}
          role="tabpanel"
          id={`${id}-${key}-panel`}
          aria-labelledby={`${id}-${key}-tab`}
          hidden={selected !== key}
          className="fix-tabs__panel"
        >
          {panels[key]}
        </div>
      ))}
    </div>
  );
}
