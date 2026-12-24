> A **reducer** is a function that takes the current state and an action, and returns the next state. It keeps all the rules for changing that state in one place.

A screen that loads something often starts with `isLoading`, `error` and `data`. Then one day it shows a spinner and an error at the same time, because somebody forgot to reset one of them.

Describe the situations instead, so that a combination that makes no sense can't be written down. In TypeScript that's a **discriminated union**: each situation has a name and only the data that belongs to it. TypeScript won't let you read the photos unless they've been loaded.

A reducer works well with states like these. `useReducer` gives you the state and a function called `dispatch`. You call it with an action, which is a small object that says what happened.

```tsx
import { act, render, screen } from '@testing-library/react';
import { useReducer } from 'react';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; photos: string[] }
  | { status: 'failed'; reason: string };

type Action =
  { type: 'opened' } | { type: 'arrived'; photos: string[] } | { type: 'broke'; reason: string };

function albumReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'opened':
      return { status: 'loading' };
    case 'arrived':
      // An answer nobody is waiting for any more.
      return state.status === 'loading' ? { status: 'loaded', photos: action.photos } : state;
    case 'broke':
      return { status: 'failed', reason: action.reason };
  }
}

let tell: (action: Action) => void = () => {};

function Album() {
  const [state, dispatch] = useReducer(albumReducer, { status: 'idle' });
  tell = dispatch;
  switch (state.status) {
    case 'idle':
      return <p>Pick an album</p>;
    case 'loading':
      return <p>Loading</p>;
    case 'loaded':
      return <p>{state.photos.length} photos</p>;
    case 'failed':
      return <p>{state.reason}</p>;
  }
}

const { container } = render(<Album />);
const show = () => console.log(container.textContent);
show();
act(() => tell({ type: 'arrived', photos: ['late.jpg'] }));
show();
act(() => tell({ type: 'opened' }));
show();
act(() => tell({ type: 'arrived', photos: ['a.jpg', 'b.jpg'] }));
show();
```

```output
Pick an album
Pick an album
Loading
2 photos
```

The late answer changed nothing, because the reducer knows that nobody asked. Add a fifth status, and TypeScript points at every `switch` that doesn't handle it.

## Test it without a screen

A reducer is an ordinary function. It doesn't need React to be tested.

```tsx
interface Line {
  item: string;
  amount: number;
}
type Action = { type: 'added'; item: string } | { type: 'removed'; item: string };

function basketReducer(lines: readonly Line[], action: Action): readonly Line[] {
  switch (action.type) {
    case 'added':
      return lines.some((line) => line.item === action.item)
        ? lines.map((line) =>
            line.item === action.item ? { ...line, amount: line.amount + 1 } : line,
          )
        : [...lines, { item: action.item, amount: 1 }];
    case 'removed':
      return lines.filter((line) => line.item !== action.item);
  }
}

const actions: Action[] = [
  { type: 'added', item: 'tea' },
  { type: 'added', item: 'milk' },
  { type: 'added', item: 'tea' },
  { type: 'removed', item: 'milk' },
];
console.log(actions.reduce(basketReducer, []));
```

```output
[ { item: 'tea', amount: 2 } ]
```

If somebody reports a bug, the list of actions is a recipe for it. Put them in a test and you have the same state they had.

Keep a reducer **pure**, which means that the same input always gives the same result and nothing else changes: return new objects, and don't send requests, read the clock or change the old state in it. In `StrictMode`, React calls it twice during development to help you notice.

## useState or useReducer?

Stay with `useState` for values that don't depend on each other. Change when several values move together, when the next state depends on the last in more than one way, or when you find yourself calling three setters in a row. Name actions after what happened, such as `arrived`, and not after what to set. Then the reducer decides what it means.
