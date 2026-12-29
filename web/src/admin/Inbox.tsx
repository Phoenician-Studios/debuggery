import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { AdminNav, type AdminPage } from './AdminNav.tsx';
import './admin.css';

interface InboxProps<Item> {
  page: AdminPage;
  title: string;
  /** What to keep in mind while reading. */
  note: string;
  loaded: Item[];
  /** The API sends at most this many that are open. */
  maxOpen: number;
  idOf: (item: Item) => string;
  isOpen: (item: Item) => boolean;
  /** The checkbox for the ones that aren't open. */
  showRest: string;
  /** Says that some are missing, and how to get to them. */
  cutOffText: string;
  /** Call `onChange` with the changed item and what to say about it once it's been saved. */
  children: (item: Item, onChange: (changed: Item, status: string) => void) => ReactNode;
}

/** Where the heading of an item is, so that the focus can go there. */
export const itemHeadingId = (id: string) => `inbox-${id}`;

const emptyId = 'inbox-empty';

/** What people wrote to us, with the ones we've dealt with out of the way. */
export function Inbox<Item>({
  page,
  title,
  note,
  loaded,
  maxOpen,
  idOf,
  isOpen,
  showRest,
  cutOffText,
  children,
}: InboxProps<Item>) {
  const headingRef = usePageHeading('Admin');
  const [items, setItems] = useState(loaded);
  const [showsRest, setShowsRest] = useState(false);
  const [status, setStatus] = useState('');
  const shown = items.filter((item) => showsRest || isOpen(item));
  const isCutOff = loaded.filter(isOpen).length === maxOpen;
  const restCount = items.filter((item) => !isOpen(item)).length;

  function handleChange(changed: Item, newStatus: string) {
    const index = shown.findIndex((item) => idOf(item) === idOf(changed));
    const next = shown[index + 1] ?? shown[index - 1];
    flushSync(() => {
      setItems((current) => current.map((item) => (idOf(item) === idOf(changed) ? changed : item)));
      setStatus(newStatus);
    });
    // The button that had the focus went away with its item.
    if (document.activeElement === document.body) {
      document.getElementById(next ? itemHeadingId(idOf(next)) : emptyId)?.focus();
    }
  }

  return (
    <div className="admin-page">
      <AdminNav page={page} />
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <p className="admin-note">{note}</p>
      {isCutOff && <p>{cutOffText}</p>}
      <label className="inbox-filter">
        <input
          type="checkbox"
          checked={showsRest}
          onChange={(event) => setShowsRest(event.target.checked)}
        />
        {`${showRest} (${restCount})`}
      </label>
      <p role="status" className="visually-hidden">
        {status}
      </p>
      {shown.length === 0 ? (
        <p id={emptyId} tabIndex={-1}>
          Nothing new to read.
        </p>
      ) : (
        <ul className="inbox">
          {shown.map((item) => (
            <li key={idOf(item)}>{children(item, handleChange)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
