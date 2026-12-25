> **Props** are the inputs of a component. The component that renders it, called its **parent**, sets them like the attributes of an HTML tag, and the component receives them as one object.

A component without props always shows the same thing. With props, one component serves many places, and its list of props tells the next developer what it needs, just as the parameters of a function do. TypeScript checks that list wherever the component is used.

Passing a value down is the easy part. What takes some thought is which component should own a value that several of them need, because in React data only goes down, from a parent to its children.

An email app lists its folders, and each one can show how many messages are unread:

```tsx Folder.tsx
interface FolderProps {
  name: string;
  unread?: number;
}

export function Folder({ name, unread = 0 }: FolderProps) {
  return (
    <p>
      {name}: {unread} unread
    </p>
  );
}
```

```tsx Mailbox.tsx
import { Folder } from './Folder';

export function Mailbox() {
  return (
    <>
      <Folder name="Inbox" unread={3} />
      <Folder name="Drafts" />
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Mailbox } from './Mailbox';

await open(<Mailbox />);
```

```output
Open the page
  Page:
    Inbox: 3 unread
    Drafts: 0 unread
```

`{ name, unread = 0 }` takes the two values out of the props object, and `unread` gets a default for when the parent leaves it out. Text can be passed in quotes. Everything else goes in curly braces: `unread={3}`, `isOpen={true}`, `messages={list}`.

## Data goes down, events go up

A component never changes its own props. They belong to the parent, and when something changes, the parent passes new ones. If a child could change them, you'd have to search every component below to find out where a wrong value came from.

A child still has to tell its parent when something happens. For that, the parent passes a function down, and the child calls it. On the booking page of a campsite, a button adds a night:

```tsx Stepper.tsx
interface StepperProps {
  value: number;
  onChange: (next: number) => void;
}

export function Stepper({ value, onChange }: StepperProps) {
  return <button onClick={() => onChange(value + 1)}>One more</button>;
}
```

```tsx Stay.tsx
import { useState } from 'react';
import { Stepper } from './Stepper';

export function Stay() {
  const [nights, setNights] = useState(1);

  return (
    <>
      <p>
        Nights: {nights}, price: ${nights * 30}
      </p>
      <Stepper value={nights} onChange={setNights} />
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Stay } from './Stay';

const page = await open(<Stay />);
await page.click('One more');
```

```output
Open the page
  Page:
    Nights: 1, price: $30
    [One more]
Click "One more"
  Page: Nights: 2, price: $60
```

The number lives in `Stay`, because the price depends on it as well. `Stepper` only reports what was clicked. It doesn't know that it counts nights, so the same button can count guests or tents. `useState` keeps the number between renders, and [State](/#/lessons/react-state) explains how.

Props and state are easy to mix up, because both hold data that a component shows:

| Question                      | Props                       | State                       |
| ----------------------------- | --------------------------- | --------------------------- |
| Who sets it?                  | The parent                  | The component itself        |
| Can the component change it?  | No                          | Yes, with the setter        |
| What happens when it changes? | The component renders again | The component renders again |

A value that can be calculated from props needs neither. `Stay` works out the price while it renders, so the price can't get out of step with the nights.

## Children

Whatever you write between the opening and the closing tag of a component arrives as a prop called `children`. That lets you build a frame, such as a card or a dialog, that doesn't know what goes inside:

```tsx Card.tsx
import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
}

export function Card({ title, children }: CardProps) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
```

```tsx Confirmation.tsx
import { Card } from './Card';

export function Confirmation() {
  return (
    <Card title="See you in June">
      <p>Pitch 12, by the river</p>
      <button>Print</button>
    </Card>
  );
}
```

```tsx hidden
import { html, open } from '../page';
import { Confirmation } from './Confirmation';

await open(<Confirmation />, html);
```

```output
Open the page
  HTML:
    <section>
      <h2>See you in June</h2>
      <p>Pitch 12, by the river</p>
      <button>Print</button>
    </section>
```

Building bigger components out of smaller ones like this is called **composition**. It's how React code is reused, where other languages might use inheritance.

Composition also helps against **prop drilling**, which is when a value passes through several components that don't use it, only to reach one far below. If the page creates that inner component itself and hands it down as `children`, the ones in between never see the value. For values that are needed nearly everywhere, such as the signed-in person, there's [context](/#/lessons/react-context).

## Explain it

Answer out loud before you open the points: **what's the difference between props and state?**

<details>
<summary>What a good answer covers</summary>

- Props come from the parent, and the component can only read them.
- State belongs to the component, which changes it with a setter.
- A change to either makes the component render again.
- A parent often passes its state down as a prop, along with a function to change it.
- A value that can be calculated from props doesn't need to be state.

</details>
