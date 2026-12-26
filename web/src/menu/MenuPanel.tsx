import { useRef, type ReactNode } from 'react';
import { SectionIcon } from './SectionIcon.tsx';

interface MenuPanelProps {
  name: string;
  icon: 'practice' | 'more';
  /** The page that's open is one of the links in here. */
  isCurrent: boolean;
  /** The links. Following one closes the panel, because most pages open without a new document. */
  children: ReactNode;
}

/** A button in the menu that opens a few more links. On a phone they come up from the bar. */
export function MenuPanel({ name, icon, isCurrent, children }: MenuPanelProps) {
  const id = `menu-${icon}`;
  const panelRef = useRef<HTMLUListElement>(null);
  return (
    <>
      <button type="button" popoverTarget={id} aria-current={isCurrent ? 'true' : undefined}>
        <SectionIcon section={icon} />
        <span>
          {name}
          <svg className="site-header__arrow" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>
      <ul
        ref={panelRef}
        id={id}
        className="menu-panel"
        popover="auto"
        onClick={({ target }) => {
          if (target instanceof Element && target.closest('a')) panelRef.current?.hidePopover();
        }}
      >
        {children}
      </ul>
    </>
  );
}
