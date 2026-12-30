> A **reducer** is a function that takes the current state and an action, and returns the next state. It keeps all the rules for changing that state in one place.

A screen that loads something often starts with three separate values: `isLoading`, `error` and `photos`. Together they allow combinations that make no sense, such as a spinner next to an error message. Every handler has to remember to reset the others, and sooner or later one of them doesn't.

It's safer to describe the situations that the screen can be in, so that a senseless combination can't be written down. In TypeScript, that's a **discriminated union**: every situation has a `status`, and holds only the data that belongs to it. An **action** is an object that says what happened, and the reducer decides what that means for the state.

In a photo app, people open an album, which can take a moment. They can also change their mind and cancel:

```tsx albumReducer.ts
export type AlbumState =
  | { status: 'closed' }
  | { status: 'loading' }
  | { status: 'open'; photos: string[] }
  | { status: 'failed' };

export type AlbumAction =
  | { type: 'requested' }
  | { type: 'canceled' }
  | { type: 'loaded'; photos: string[] }
  | { type: 'failed' };

export function albumReducer(state: AlbumState, action: AlbumAction): AlbumState {
  if (action.type === 'requested') return { status: 'loading' };
  // Whatever else arrives only matters to someone who is still waiting.
  if (state.status !== 'loading') return state;
  switch (action.type) {
    case 'canceled':
      return { status: 'closed' };
    case 'loaded':
      return { status: 'open', photos: action.photos };
    case 'failed':
      return { status: 'failed' };
  }
}
```

```tsx albumReducer.test.ts
import { expect, it } from 'vitest';
import { albumReducer, type AlbumAction } from './albumReducer';

it('stays closed when the photos arrive after someone canceled', () => {
  const actions: AlbumAction[] = [
    { type: 'requested' },
    { type: 'canceled' },
    { type: 'loaded', photos: ['beach.jpg'] },
  ];
  expect(actions.reduce(albumReducer, { status: 'closed' })).toEqual({ status: 'closed' });
});
```

```output
✓ stays closed when the photos arrive after someone canceled
```

The rule about late photos is a single line in one function. It would be hard to get right with three separate values that several handlers change.

Because a reducer is an ordinary function, its test needs neither a page nor a click. The array method `reduce` runs one action after another, just as React does. When somebody reports a bug, the actions that led to it make a good test: put them in the list, and you have the state that person had.

## Use it in a component

`useReducer` takes the reducer and the first state. It returns the current state and a function called `dispatch`, which sends an action to the reducer. `fetchPhotos` asks the server for the photos:

```tsx Album.tsx
import { useReducer } from 'react';
import { albumReducer } from './albumReducer';
import { fetchPhotos } from './api';

export function Album() {
  const [state, dispatch] = useReducer(albumReducer, { status: 'closed' });

  async function open() {
    dispatch({ type: 'requested' });
    try {
      dispatch({ type: 'loaded', photos: await fetchPhotos() });
    } catch {
      dispatch({ type: 'failed' });
    }
  }

  switch (state.status) {
    case 'closed':
      return <button onClick={open}>Open the album</button>;
    case 'loading':
      return <button onClick={() => dispatch({ type: 'canceled' })}>Cancel</button>;
    case 'open':
      return <p>{state.photos.length} photos</p>;
    case 'failed':
      return <button onClick={open}>Try again</button>;
  }
}
```

```tsx hidden api.ts
export const fetchPhotos = () =>
  new Promise<string[]>((resolve) => setTimeout(() => resolve(['beach.jpg', 'boat.jpg']), 200));
```

```tsx hidden
import { open } from '../page';
import { Album } from './Album';

const page = await open(<Album />);
await page.click('Open the album');
await page.click('Cancel');
await page.wait(200);
await page.click('Open the album');
await page.wait(200);
```

```output
Open the page
  Page: [Open the album]
Click "Open the album"
  Page: [Cancel]
Click "Cancel"
  Page: [Open the album]
Wait 200 ms
  Page: (no change)
Click "Open the album"
  Page: [Cancel]
Wait 200 ms
  Page: 2 photos
  Gone: [Cancel]
```

The first response arrived after the click on "Cancel", and nothing changed. The component only says what happened, and shows what the state says. TypeScript checks both parts. `state.photos` can only be read where the status is `'open'`, and when you add an action, it reports that the reducer doesn't handle it yet.

One thing this reducer can't do is tell two requests apart. If someone cancels and opens the album again at once, the response to the first request counts for the second. Here, both bring the same photos. Where it matters, give each request an id, and keep it in the state and in the actions.

## Keep it pure

A reducer has to be **pure**, which means that the same state and action always give the same result, and nothing else changes. Return a new object, and don't change the old state, send a request or read the clock in there. Do that in the handler, and put the result in the action. During development, `StrictMode` calls every reducer twice, so that a mistake like this shows up early.

## useState or useReducer?

`useState` is simpler, and it's enough for values that don't depend on each other. Change to a reducer when several values always change together, when the next state depends on the current one in several ways, or when the same three setters appear in more than one handler.

Name actions after what happened, such as `loaded`, instead of after what to set, such as `setPhotos`. Then the handler doesn't have to know the rules, and the reducer can change them without touching it.

## Explain it

Answer out loud before you open the points: **when would you use `useReducer` instead of `useState`?**

<details>
<summary>What a good answer covers</summary>

- When several values always change together, or when the next state depends on the current one in several ways. For values that don't depend on each other, `useState` is enough.
- A reducer takes the current state and an action, and returns the next state. So all the rules are in one place.
- The handlers only say what happened, by dispatching an action such as `loaded`.
- It's an ordinary function, so you can test it without a page.
- It has to be pure: return a new object, and don't send a request or change the old state in it.

</details>
