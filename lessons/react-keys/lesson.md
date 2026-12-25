> A **key** is a string or a number that identifies an item of a list, so that React can match each item with the one it rendered before.

When a component renders again, React compares the new elements with the previous ones and updates only what's different on the page. That comparison is called **reconciliation**. In a list, it can't tell a new first item from an old one that has changed, so it asks you for a `key` on every element that you create in a `map`.

The position in the array looks like a handy key, because `map` already gives it to you. It works until an item is added at the top, removed or moved. From then on, the text on the page is still right, which is why the mistake gets through a review. What's wrong is everything React keeps for an item, such as the words someone typed into it.

A support team answers its customers from an inbox. Every ticket has a field for the reply, and `fetchTickets` asks the server for the open tickets, with the newest first.

```tsx Inbox.tsx
import { useState } from 'react';
import { fetchTickets, type Ticket } from './tickets';

export function Inbox({ openTickets }: { openTickets: Ticket[] }) {
  const [tickets, setTickets] = useState(openTickets);

  async function refresh() {
    setTickets(await fetchTickets());
  }

  return (
    <>
      <button onClick={refresh}>Refresh</button>
      <ul>
        {tickets.map((ticket, index) => (
          <li key={index}>
            <label>
              Reply to {ticket.customer} <input />
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
```

```tsx hidden tickets.ts
export interface Ticket {
  id: string;
  customer: string;
}

export const ana: Ticket = { id: 't-81', customer: 'Ana' };
const zoe: Ticket = { id: 't-82', customer: 'Zoe' };

export async function fetchTickets(): Promise<Ticket[]> {
  return [zoe, ana];
}
```

```tsx hidden
import { open } from '../page';
import { Inbox } from './Inbox';
import { ana } from './tickets';

const page = await open(<Inbox openTickets={[ana]} />);
await page.type('A new one is on its way', 'Reply to Ana');
await page.click('Refresh');
```

```output
Open the page
  Page:
    [Refresh]
    Reply to Ana ""
Type "A new one is on its way" into "Reply to Ana"
  Page: Reply to Ana "A new one is on its way"
Click "Refresh"
  Page:
    Reply to Zoe "A new one is on its way"
    Reply to Ana ""
```

The reply to Ana is now in the field for Zoe. Before the refresh, 0 was the key of Ana's ticket, and after it, 0 is the key of Zoe's. React therefore kept the first row with its field and only changed the name in the label. The row it added is the second one, which is Ana's. There was no error and no warning.

The id of a ticket stays with the ticket, wherever it is in the list:

```diff Inbox.tsx
-        {tickets.map((ticket, index) => (
-          <li key={index}>
+        {tickets.map((ticket) => (
+          <li key={ticket.id}>
```

```output
Open the page
  Page:
    [Refresh]
    Reply to Ana ""
Type "A new one is on its way" into "Reply to Ana"
  Page: Reply to Ana "A new one is on its way"
Click "Refresh"
  Page:
    Reply to Zoe ""
    Reply to Ana "A new one is on its way"
```

## What makes a good key

A key has to be unique in its list and stay the same for as long as the item exists.

- **An id from the data** does both, and it's the best choice. When an item is created in the browser, give it an id at that moment, for example with `crypto.randomUUID()`, and keep it with the item.
- **The index** is fine for a list that never changes or only grows at the end, because each position then always belongs to the same item.
- **`Math.random()`** while rendering is the worst choice. Every row gets a new key on every render, so React removes all of them and builds them again, and whoever is typing loses the text and the focus.

## A key can also reset a component

React keeps a component's state for as long as it renders the same component in the same place. Sometimes that's too long. On the page of a cooking school, visitors pick a course and choose how many seats to book.

```tsx SeatPicker.tsx
import { useState } from 'react';

export function SeatPicker({ course }: { course: string }) {
  const [seats, setSeats] = useState(1);

  return (
    <>
      <p>
        {course}, seats: {seats}
      </p>
      <button onClick={() => setSeats(seats + 1)}>Add a seat</button>
    </>
  );
}
```

```tsx Booking.tsx
import { useState } from 'react';
import { SeatPicker } from './SeatPicker';

const courses = ['Baking bread', 'Knife skills'];

export function Booking() {
  const [course, setCourse] = useState('Baking bread');

  return (
    <>
      {courses.map((name) => (
        <button key={name} onClick={() => setCourse(name)}>
          {name}
        </button>
      ))}
      <SeatPicker course={course} />
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Booking } from './Booking';

const page = await open(<Booking />);
await page.click('Add a seat');
await page.click('Knife skills');
```

```output
Open the page
  Page:
    [Baking bread] [Knife skills]
    Baking bread, seats: 1
    [Add a seat]
Click "Add a seat"
  Page: Baking bread, seats: 2
Click "Knife skills"
  Page: Knife skills, seats: 2
```

The two seats were meant for the baking course. For React, it's still the same `SeatPicker` in the same place, with a different prop, so it kept the state. Give it a key, and each course gets a picker of its own:

```diff Booking.tsx
-      <SeatPicker course={course} />
+      <SeatPicker key={course} course={course} />
```

```output
Open the page
  Page:
    [Baking bread] [Knife skills]
    Baking bread, seats: 1
    [Add a seat]
Click "Add a seat"
  Page: Baking bread, seats: 2
Click "Knife skills"
  Page: Knife skills, seats: 1
```

When the key changes, React removes the old component together with its state and creates a new one. The alternative is an effect that sets the state back, but then React renders twice, the first time with the old number.

## Explain it

Answer out loud before you open the points: **why shouldn't you use the array index as a key?**

<details>
<summary>What a good answer covers</summary>

- A key tells React which item is which from one render to the next.
- An index names a position, not an item. After you add an item at the top, remove one or sort the list, the same index belongs to another item.
- React then keeps the state for the position, so what somebody typed ends up next to the wrong item.
- Use an id from the data. `Math.random()` is worse than the index, because every row is rebuilt on every render.
- The index is fine for a list that never changes or only grows at the end.

</details>
