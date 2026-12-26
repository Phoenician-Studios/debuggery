import { useLayoutEffect, useRef } from 'react';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { ModalDialog } from '../ModalDialog.tsx';
import type { ItemList } from './itemList.ts';

interface ListPickerProps {
  list: ItemList;
  currentId: string;
  onClose: () => void;
}

/** The whole list, to go straight to any item in it. It opens at the one the player is on. */
export function ListPicker({ list, currentId, onClose }: ListPickerProps) {
  const currentRef = useRef<HTMLAnchorElement>(null);
  // Before anything is drawn, so a key pressed right away already goes to the list.
  useLayoutEffect(() => {
    currentRef.current?.focus({ preventScroll: true });
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <ModalDialog labelledBy="list-picker-heading" className="list-picker" onClose={onClose}>
      <div className="list-picker__top">
        <h2 id="list-picker-heading">{list.name}</h2>
        <button type="button" className="text-button" onClick={onClose}>
          Close
        </button>
      </div>
      <ol>
        {list.items.map(({ id, title, difficulty }) => (
          <li key={id}>
            <a
              href={list.hrefOf(id)}
              {...(id === currentId && {
                ref: currentRef,
                'aria-current': 'page',
                // It leads to the page behind this dialog.
                onClick: onClose,
              })}
            >
              <span className="list-picker__title">{title}</span>
              <span className="list-picker__facts">
                <DifficultyLabel difficulty={difficulty} />
                {list.isDone(id) && <span className="list-picker__done">{list.doneWord}</span>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </ModalDialog>
  );
}
