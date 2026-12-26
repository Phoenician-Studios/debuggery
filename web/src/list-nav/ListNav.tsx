import { useState } from 'react';
import { currentAddress, openAddress } from '../addresses/currentAddress.ts';
import { useControlStyle } from '../useIsTakenOver.ts';
import { placeIn, type ItemList } from './itemList.ts';
import './list-nav.css';

interface ListNavProps {
  list: ItemList;
  /** The item that's open. Give this component the same key, so its list closes on the way to another. */
  currentId: string;
}

/** The way back to a list, to the items before and after this one, and to any other. */
export function ListNav({ list, currentId }: ListNavProps) {
  const [picker, setPicker] = useState<typeof import('./ListPicker.tsx')>();
  const controlStyle = useControlStyle();
  const place = placeIn(list.items, currentId);
  const placeText = `${place?.number} of ${list.items.length}`;

  async function pick() {
    const openedAt = currentAddress();
    try {
      setPicker(await import('./ListPicker.tsx'));
    } catch {
      // The page with the list does the same job, unless the player has gone elsewhere by now.
      if (currentAddress() === openedAt) openAddress(list.href);
    }
  }

  return (
    <nav className="list-nav" aria-label={list.name}>
      <a className="back-link" href={list.href}>
        ← {list.name}
      </a>
      {place && (
        <div className="list-nav__steps">
          <Step word="Previous" to={place.previous} hrefOf={list.hrefOf} />
          <button
            type="button"
            aria-label={`${placeText}, show the list`}
            aria-haspopup="dialog"
            style={controlStyle}
            onClick={() => void pick()}
          >
            {placeText}
          </button>
          <Step word="Next" to={place.next} hrefOf={list.hrefOf} />
        </div>
      )}
      {picker && (
        <picker.ListPicker list={list} currentId={currentId} onClose={() => setPicker(undefined)} />
      )}
    </nav>
  );
}

interface StepProps extends Pick<ItemList, 'hrefOf'> {
  word: 'Previous' | 'Next';
  to: ItemList['items'][number] | undefined;
}

/** A link to a neighbor. At the end of the list it keeps its place, so the other one doesn't move. */
function Step({ word, to, hrefOf }: StepProps) {
  return (
    <a
      className="list-nav__step"
      data-step={word}
      aria-label={to ? `${word}: ${to.title}` : word}
      {...(to ? { href: hrefOf(to.id) } : { role: 'link', 'aria-disabled': true })}
    >
      <span>{word}</span>
    </a>
  );
}
