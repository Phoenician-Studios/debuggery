import { useId } from 'react';
import type { Following } from './following.ts';

/** Picks a name from a list, for anyone who can't or won't click one in the evidence. */
export function FollowBar({ names, current, toggle }: Following) {
  const listId = useId();
  return (
    <div className="follow-bar">
      <label htmlFor={listId}>Follow a name</label>
      <select
        id={listId}
        value={current ?? ''}
        onChange={({ target }) => {
          const name = target.value || current;
          if (name) toggle(name);
        }}
      >
        <option value="">Nobody and nothing</option>
        {names.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      {current === null ? (
        <p>Or click one in the logs or a table, to find it everywhere else.</p>
      ) : (
        <button type="button" className="text-button" onClick={() => toggle(current)}>
          Stop following
        </button>
      )}
    </div>
  );
}
