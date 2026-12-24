> A **key** is a value that tells React which item of a list is which from one render to the next, so each one keeps its own state. It has to be unique in the list and stay the same for the same item.

When a list changes, React compares the new version with the old one to find out what to update. That's called reconciliation, and it matches the rows by `key`. If you use the position in the array as the key, React believes that the first row is always the same row.

Here every row has a box to type in. Someone writes a note next to Ana, then Zoe is added at the top.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';

interface Person {
  id: string;
  name: string;
}

function People({
  people,
  keyFor,
}: {
  people: Person[];
  keyFor: (p: Person, i: number) => React.Key;
}) {
  return people.map((person, index) => (
    <label key={keyFor(person, index)}>
      {person.name} <input />
    </label>
  ));
}

const ana = { id: 'a1', name: 'Ana' };
const zoe = { id: 'z9', name: 'Zoe' };

function tryIt(title: string, keyFor: (p: Person, i: number) => React.Key) {
  const { rerender, unmount } = render(<People people={[ana]} keyFor={keyFor} />);
  fireEvent.change(screen.getByLabelText('Ana'), { target: { value: 'likes tea' } });
  rerender(<People people={[zoe, ana]} keyFor={keyFor} />);
  for (const { name } of [zoe, ana]) {
    const note = screen.getByLabelText<HTMLInputElement>(name).value;
    console.log(`${title}: ${name} has "${note}"`);
  }
  unmount();
}

tryIt('index as key', (_person, index) => index);
tryIt('id as key', (person) => person.id);
```

```output
index as key: Zoe has "likes tea"
index as key: Ana has ""
id as key: Zoe has ""
id as key: Ana has "likes tea"
```

With the index, Ana's note jumped to Zoe. Nothing crashed and nobody got a warning, which is why this one reaches production.

A key should come from the data and stay the same for as long as the thing exists. An id from the database is ideal. `Math.random()` is the worst choice, because every row is thrown away and rebuilt on every render, and whoever is typing loses their place. The index is fine for a list that never changes order, never loses a row and holds no state.

## A key can also start something over

React keeps a component's state while the same component stays in the same place. If you change its key, React treats it as a different one and starts fresh.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Message({ to }: { to: string }) {
  const [text, setText] = useState('');
  return (
    <input aria-label={`Message to ${to}`} value={text} onChange={(e) => setText(e.target.value)} />
  );
}

const draft = () => JSON.stringify(screen.getByRole<HTMLInputElement>('textbox').value);
const type = (value: string) =>
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });

const { rerender } = render(<Message to="Sam" />);
type('happy birthday');
rerender(<Message to="Kim" />);
console.log('no key:', draft());

rerender(<Message key="Sam" to="Sam" />);
type('happy birthday');
rerender(<Message key="Kim" to="Kim" />);
console.log('with a key:', draft());
```

```output
no key: "happy birthday"
with a key: ""
```

Without the key, Sam's message is one click away from being sent to Kim. With it, you don't need an effect that clears the form.

## Explain it

Answer out loud before you open the points: **why shouldn't you use the array index as a key?**

<details>
<summary>What a good answer covers</summary>

- A key tells React which item is which from one render to the next.
- An index names a position, not an item. After you insert, remove or sort, the same index belongs to another item.
- React then keeps the state for the position, so what somebody typed ends up next to the wrong row.
- Use an id from the data. `Math.random()` is worse, because every row is rebuilt on every render.
- The index is fine for a list that never changes order, never loses a row and holds no state.

</details>
