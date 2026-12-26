> **React Testing Library** is a library for testing components the way people use them. A test finds something on the page, interacts with it, and checks what the page shows.

Someone who uses your page doesn't know about state, props or class names. They see a button that says "Add", and they click it. A test that does the same fails when the page is broken for them, and keeps passing when you rewrite the component without changing what it does.

Tests that look inside a component do the opposite. They fail after a harmless refactoring, and still pass when a button has disappeared. People stop trusting tests like that, and then they stop reading them.

This shopping list removes the spaces around an item, and ignores an empty one:

```tsx ShoppingList.tsx
import { useState, type SubmitEvent } from 'react';

export function ShoppingList() {
  const [items, setItems] = useState<string[]>([]);
  const [text, setText] = useState('');

  function add(event: SubmitEvent) {
    event.preventDefault();
    const item = text.trim();
    if (item !== '') setItems([...items, item]);
    setText('');
  }

  return (
    <form onSubmit={add}>
      <label>
        Item <input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <button>Add</button>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </form>
  );
}
```

```tsx ShoppingList.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { ShoppingList } from './ShoppingList';

it('adds an item without the spaces around it', async () => {
  const user = userEvent.setup();
  render(<ShoppingList />);
  await user.type(screen.getByRole('textbox', { name: 'Item' }), '  Milk ');
  await user.click(screen.getByRole('button', { name: 'Add' }));
  expect(screen.getByRole('listitem')).toHaveTextContent('Milk');
});

it('ignores an empty item', async () => {
  const user = userEvent.setup();
  render(<ShoppingList />);
  await user.type(screen.getByRole('textbox', { name: 'Item' }), '   {Enter}');
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
});
```

```output
✓ adds an item without the spaces around it
✓ ignores an empty item
```

`render` puts the component on a page in memory. `getByRole` finds elements by their role and name, which is also how a screen reader announces them. `userEvent` types and clicks as a person does, with every key press and change of focus along the way. The simpler `fireEvent` sends a single event.

Nothing in the tests mentions `items` or `setText`. You could move the state to a reducer, and they'd still pass. If the label went missing, they would fail, and so would a person who uses a screen reader.

## Which query to use

1. **`getByRole` with a `name`** works for nearly everything: buttons, links, headings and fields.
2. **`getByLabelText`** is for form fields, and **`getByText`** for plain text.
3. **`getByTestId`** is for what has neither a role nor text, such as a drawing.

`getBy` throws an error when it finds nothing or more than one element, so finding something is already a check. `queryBy` returns `null` when there's nothing, which makes it the right one for saying that something isn't there.

## When the page changes later

After a request, the page changes at a moment that the test can't know. Waiting a fixed time makes a test either slow or unreliable. `findBy` looks again and again until the element appears, for up to a second.

The start page of a town shows the latest headline. Loading it can end in three ways, and each one deserves a test:

```tsx News.tsx
import { useEffect, useState } from 'react';

export function News({ load }: { load: () => Promise<string[]> }) {
  const [headlines, setHeadlines] = useState<string[]>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    load().then(setHeadlines, () => setHasFailed(true));
  }, [load]);

  if (hasFailed) return <p role="alert">The news couldn't be loaded</p>;
  if (!headlines) return <p>Loading</p>;
  return headlines.length === 0 ? <p>No news today</p> : <h2>{headlines[0]}</h2>;
}
```

```tsx News.test.tsx
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { News } from './News';

it('shows the latest headline once it has loaded', async () => {
  const load = async () => ['The bridge is open again', 'Market moves to Friday'];
  render(<News load={load} />);
  expect(screen.getByText('Loading')).toBeInTheDocument();
  expect(await screen.findByRole('heading')).toHaveTextContent('The bridge is open again');
});

it('says so when there is no news', async () => {
  const load = async () => [];
  render(<News load={load} />);
  expect(await screen.findByText('No news today')).toBeInTheDocument();
});

it('says so when the news cannot be loaded', async () => {
  const load = () => Promise.reject(new Error('503'));
  render(<News load={load} />);
  expect(await screen.findByRole('alert')).toHaveTextContent("The news couldn't be loaded");
});
```

```output
✓ shows the latest headline once it has loaded
✓ says so when there is no news
✓ says so when the news cannot be loaded
```

The last two are the ones that people forget, in the test and in the component.

Here, `load` is a prop, so a test can pass its own. When a component calls `fetch` itself, use Mock Service Worker. It intercepts the request before it leaves and responds to it, so the component runs exactly as it does for a visitor.

If a warning mentions `act`, something changed on the page after the test had stopped looking. Wait for what a person would see at that point, for example with `findBy`, and the warning goes away.

## What to leave out

- **State and the inside of hooks.** Check the page instead. A custom hook with a lot of logic can be tested with `renderHook`.
- **A snapshot of the whole page.** It fails on every small change, so people update it without reading what changed.
- **Rules that aren't about the page**, such as how a discount is calculated. Move them to a function and test that directly, which is shorter and much faster.
- **Colors and layout.** The page in memory has no layout. Test the most important paths, such as signing in and paying, in a real browser with a tool like Playwright.
