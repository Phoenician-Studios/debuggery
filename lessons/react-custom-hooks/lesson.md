> A **custom hook** is a function whose name starts with `use` and which calls other hooks. It lets components share stateful logic, but not the state itself.

Each component that calls the hook gets a state of its own.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function useToggle(initial = false) {
  const [isOn, setIsOn] = useState(initial);
  const toggle = () => setIsOn((current) => !current);
  return { isOn, toggle };
}

function Settings() {
  const sound = useToggle(true);
  const captions = useToggle();
  return (
    <>
      <button onClick={sound.toggle}>Sound {sound.isOn ? 'on' : 'off'}</button>
      <button onClick={captions.toggle}>Captions {captions.isOn ? 'on' : 'off'}</button>
    </>
  );
}

render(<Settings />);
fireEvent.click(screen.getByText('Captions off'));
console.log(screen.getAllByRole('button').map((button) => button.textContent));
```

```output
[ 'Sound on', 'Captions on' ]
```

Name a hook after what it's for, such as `useOnlineStatus` or `useDebounced`. A `useMount` or a `useData` that does five things only moves the mess to another file.

## Debouncing a value

Searching on every key press sends far too many requests. **Debouncing** means waiting until the changes have stopped for a moment. This hook gives you a value that follows another one, debounced.

```tsx
import { act, render } from '@testing-library/react';
import { useEffect, useState } from 'react';

function useDebounced<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

function Search({ typed }: { typed: string }) {
  const query = useDebounced(typed, 100);
  useEffect(() => console.log(`search for "${query}"`), [query]);
  return null;
}

const { rerender } = render(<Search typed="" />);
for (const typed of ['l', 'le', 'lem', 'lemon']) rerender(<Search typed={typed} />);
await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
```

```output
search for ""
search for "lemon"
```

Each new value clears the timer of the one before it, so only the last one gets through. All the work is in the cleanup function.

## The Rules of Hooks

1. Call hooks at the top of a component or another hook. Never inside an `if`, a loop or a handler, and never after an early `return`.
2. Only call them from components and from other hooks.

The reason is simple. React doesn't know the names of your variables. It keeps the state of a component in a list and matches it up by the order of the calls. Skip one call and everything after it would get its neighbor's state. If something should only happen sometimes, call the hook anyway and put the `if` inside it.

## A ref for what isn't on the screen

`useRef` gives you a box that stays the same between renders. Changing what's in it doesn't cause a new render. It's right for a timer's id, an element you want to focus, or a value only your handlers need. If the screen shows it, it should be state.

## Context

When many components far apart need the same value, such as the theme or who is signed in, context saves you from passing it through every level, which is called prop drilling. Everything that reads a context renders again when its value changes, so it suits things that change rarely. For a value two levels down, props are still easier to follow.

## Explain it

Answer out loud before you open the points: **why can't you call a hook inside an `if`?**

<details>
<summary>What a good answer covers</summary>

- React keeps a component's hooks in a list and matches them by the order of the calls, not by name.
- If one call is skipped, every hook after it would get the wrong state.
- So call hooks at the top level, before any early `return`, and put the condition inside the hook or in what you pass to it.
- `use` is the exception. It can be called inside an `if` or a loop.

</details>
