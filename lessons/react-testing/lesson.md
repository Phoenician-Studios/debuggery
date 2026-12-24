> **React Testing Library** is a library for testing components the way people use them: find something on the page, interact with it, and check what the page shows.

A person using your page doesn't know about state, props or class names. They see a button that says "Add", and they press it. If your tests do the same, they break when the page breaks, and keep working when you rewrite the component.

Testing Library is built around that. `getByRole` finds things the way a screen reader names them. `userEvent` types and clicks like a person does, with every key press and focus change on the way. `fireEvent`, which other lessons use to stay short, sends one single event.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type FormEvent } from 'react';

function ShoppingList() {
  const [items, setItems] = useState<string[]>([]);
  const [text, setText] = useState('');

  function add(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setItems([...items, text.trim()]);
    setText('');
  }

  return (
    <form onSubmit={add}>
      <label>
        Item <input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <button>Add</button>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </form>
  );
}

const user = userEvent.setup();
render(<ShoppingList />);
const input = screen.getByRole('textbox', { name: 'Item' });

await user.type(input, 'Bread');
await user.click(screen.getByRole('button', { name: 'Add' }));
await user.type(input, '  Milk {Enter}');
await user.type(input, '   {Enter}');

console.log(screen.getAllByRole('listitem').map((item) => item.textContent));
```

```output
[ 'Bread', 'Milk' ]
```

The spaces around the milk are gone, and the empty item wasn't added. In a real test, the last line would be `expect(...).toEqual(['Bread', 'Milk'])`. Everything above it would stay the same.

Nothing here mentions `items` or `setText`. You could move the state to a reducer, and the test wouldn't notice. It would notice if the label went missing, and so would a blind person using your page.

## Which way to look

1. **`getByRole` with a `name`**, for nearly everything: buttons, links, headings, fields.
2. **`getByLabelText`** for form fields, and **`getByText`** for plain text.
3. **`getByTestId`** when nothing else works, such as for a drawing.

`getBy` throws when it finds nothing or more than one. That's a check by itself. Use `queryBy` only to say that something isn't there, because it returns `null` for that.

## Things that take a while

After a request, the page changes later. `findBy` keeps looking for up to a second, so you don't have to guess how long to wait.

```tsx
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { useEffect, useState } from 'react';

type LoadNews = () => Promise<string[]>;

function News({ load }: { load: LoadNews }) {
  const [news, setNews] = useState<string[]>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    load().then(setNews, () => setHasFailed(true));
  }, [load]);

  if (hasFailed) return <p role="alert">No news today</p>;
  if (!news) return <p>Loading</p>;
  return news.length === 0 ? <p>Nothing happened</p> : <h2>{news[0]}</h2>;
}

const later = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 20));

const first = render(<News load={() => later(['Bridge opens'])} />);
console.log(screen.queryByRole('heading'));
console.log((await screen.findByRole('heading')).textContent);
first.unmount();

const second = render(<News load={() => later([])} />);
await waitForElementToBeRemoved(() => screen.queryByText('Loading'));
console.log(document.body.textContent);
second.unmount();

render(<News load={() => later(0).then(() => Promise.reject(new Error('offline')))} />);
console.log((await screen.findByRole('alert')).textContent);
```

```output
null
Bridge opens
Nothing happened
No news today
```

That's one component and four tests: loading, found something, found nothing, and failed. The last two are the ones people forget, in the test and in the component.

Here `load` comes in as a prop, so the test can pass its own. When a component calls `fetch` itself, use Mock Service Worker. It answers the request on its way out, and the component runs exactly as it does for a user.

If you see a warning about `act`, something changed after your test had stopped looking. Wait for what the user would see at that point, and the warning goes away.

## What to leave out

- **Checking state or calling a hook's insides.** Check the page. A custom hook with a lot of logic can be tested with `renderHook`.
- **A snapshot of the whole page.** It fails on every change, so people update it without reading.
- **Rules that aren't about the page.** Put them in a function and test that. It's shorter and a hundred times quicker.
- **Colors and layout.** There's no real browser here. Use a few Playwright tests for the most important paths, such as signing in and paying.
