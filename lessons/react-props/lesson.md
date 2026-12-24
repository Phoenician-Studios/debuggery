> **Props** are the inputs of a component. The parent sets them like attributes in HTML, and the component receives them as one object.

Props are what makes a component reusable. One `Badge` can show any text in any color.

```tsx
import { render } from '@testing-library/react';

interface BadgeProps {
  text: string;
  count?: number;
}

function Badge({ text, count = 0 }: BadgeProps) {
  return (
    <p>
      {text}: {count}
    </p>
  );
}

const { container } = render(
  <>
    <Badge text="Unread" count={3} />
    <Badge text="Drafts" />
  </>,
);
console.log(container.innerHTML);
```

```output
<p>Unread: 3</p><p>Drafts: 0</p>
```

`{ text, count = 0 }` takes the two values out of the object, and gives `count` a default for when it's left out. Text can be passed in quotes. Anything else goes in curly braces: `count={3}`, `isOpen={true}`, `items={list}`.

## Data goes down

Data flows one way in React, from a parent to its children. A component never changes its own props. They belong to the parent, and the parent passes new ones when something changes.

So how does a child tell its parent something? The parent passes a function down, and the child calls it.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Stepper({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  return <button onClick={() => onChange(value + 1)}>One more</button>;
}

function Tickets() {
  const [count, setCount] = useState(1);
  return (
    <>
      <p>{count} tickets</p>
      <Stepper value={count} onChange={setCount} />
    </>
  );
}

const { container } = render(<Tickets />);
fireEvent.click(screen.getByRole('button'));
console.log(container.querySelector('p')?.textContent);
```

```output
2 tickets
```

`Tickets` holds the number. `Stepper` shows a button and reports what was clicked. It doesn't know where the number is kept, so you can use it anywhere. [State](/#/lessons/react-state) explains `useState`.

| Question                      | Props                       | State                       |
| ----------------------------- | --------------------------- | --------------------------- |
| Who sets it?                  | The parent                  | The component itself        |
| Can the component change it?  | No                          | Yes, with the setter        |
| What happens when it changes? | The component renders again | The component renders again |

## Children

Whatever you put between the opening and the closing tag arrives as a prop called `children`. It lets you write a frame without knowing what goes inside.

```tsx
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

const { container } = render(
  <Card title="Your trip">
    <p>Lakeside to Harbor</p>
  </Card>,
);
console.log(container.innerHTML);
```

```output
<section><h2>Your trip</h2><p>Lakeside to Harbor</p></section>
```

Building bigger components by putting smaller ones inside them is called **composition**. It's how React code is shared, rather than with inheritance.

It also helps against **prop drilling**, where a value passes through many components that don't use it, only to reach one far below. Often the page can create that inner component itself and hand it down as `children`. For values that are needed everywhere, such as the signed-in person, there's [context](/#/lessons/react-context).

## Explain it

Answer out loud before you open the points: **what's the difference between props and state?**

<details>
<summary>What a good answer covers</summary>

- Props come from the parent, and the component can only read them.
- State belongs to the component, and it changes it with a setter.
- A change to either makes the component render again.
- A parent often passes its state down as a prop, along with a function to change it.
- If a value can be worked out from props, it doesn't need to be state.

</details>
