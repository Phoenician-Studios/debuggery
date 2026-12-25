> A **custom hook** is a function whose name starts with `use` and which calls other hooks. It lets components share stateful logic, but not the state itself.

Components often need the same behavior with a different look: a menu, a dialog and a list of filters can all be open or closed. A shared component would force one look on them. A custom hook shares only the behavior, and each component decides what to show.

The state is where people get it wrong. Two components that call the same hook don't share a value. Every call creates a state of its own, just like every call of `useState`. In these settings, `useToggle` is called twice:

```tsx useToggle.ts
import { useState } from 'react';

export function useToggle(startsOn = false) {
  const [isOn, setIsOn] = useState(startsOn);
  const toggle = () => setIsOn((current) => !current);
  return { isOn, toggle };
}
```

```tsx Settings.tsx
import { useToggle } from './useToggle';

export function Settings() {
  const sound = useToggle(true);
  const captions = useToggle();

  return (
    <>
      <button onClick={sound.toggle}>Sound {sound.isOn ? 'on' : 'off'}</button>
      <button onClick={captions.toggle}>Captions {captions.isOn ? 'on' : 'off'}</button>
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Settings } from './Settings';

const page = await open(<Settings />);
await page.click('Captions off');
```

```output
Open the page
  Page: [Sound on] [Captions off]
Click "Captions off"
  Page: [Sound on] [Captions on]
```

Only the captions changed. When two components need the same value, move the state up to their parent, or put it in a [context](/#/lessons/react-context).

A hook is worth writing when it has one clear purpose that its name can state, such as `useOnlineStatus`. A `useData` that does five things only moves the clutter to another file.

## Debouncing a value

**Debouncing** means waiting until something has stopped changing before you act on it. It's a common job for a custom hook, and a common question in interviews, where people want to hear how you get rid of the earlier timers.

A parcel service shows the price while the sender types the weight. Without debouncing, "12.5" would send four requests, one for every key. `useDebounced` returns a value that follows another one, but only after it has stayed the same for a while:

```tsx useDebounced.ts
import { useEffect, useState } from 'react';

export function useDebounced<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
}
```

```tsx ParcelPrice.tsx
import { useState } from 'react';
import { Price } from './Price';
import { useDebounced } from './useDebounced';

export function ParcelPrice() {
  const [weight, setWeight] = useState('');
  const settledWeight = useDebounced(weight, 300);

  return (
    <>
      <label>
        Weight in kg <input value={weight} onChange={(event) => setWeight(event.target.value)} />
      </label>
      {settledWeight && <Price weight={settledWeight} />}
    </>
  );
}
```

```tsx hidden Price.tsx
import { useEffect } from 'react';
import { sent } from '../page';

export function Price({ weight }: { weight: string }) {
  useEffect(() => sent(`GET /price?weight=${weight}`), [weight]);
  return <p>Asking for the price</p>;
}
```

```tsx hidden
import { open } from '../page';
import { ParcelPrice } from './ParcelPrice';

const page = await open(<ParcelPrice />);
for (const typed of ['1', '12', '12.', '12.5']) await page.type(typed, 'Weight in kg');
await page.wait(300);
```

```output
Open the page
  Page: Weight in kg ""
Type "1" into "Weight in kg"
  Page: Weight in kg "1"
Type "12" into "Weight in kg"
  Page: Weight in kg "12"
Type "12." into "Weight in kg"
  Page: Weight in kg "12."
Type "12.5" into "Weight in kg"
  Page: Weight in kg "12.5"
Wait 300 ms
  Request: GET /price?weight=12.5
  Page:
    Weight in kg "12.5"
    Asking for the price
```

`Price`, which isn't shown here, sends the request. It went out once, for the final weight. Every key press starts a new timer, and the cleanup function of the effect clears the one before it, so only the last timer gets to finish.

## The Rules of Hooks

1. Call hooks at the top level of a component or of another hook: not in a condition, a loop or an event handler, and not after an early `return`.
2. Call them only from components and from other hooks.

React doesn't know the names of your variables. It keeps the state of a component in a list, and matches each hook with its entry by the order of the calls. If one call is skipped, every hook after it gets the entry of its neighbor. The order therefore has to be the same in every render.

When something should only happen sometimes, call the hook anyway and put the condition inside it, or in what you pass to it. The one exception is `use`, which reads a promise or a context, and can be called in a condition or a loop. The lint rule `react-hooks/rules-of-hooks` reports the rest.

## A ref for what isn't on the page

`useRef` returns an object with a `current` property, and it's the same object in every render. Changing `current` doesn't cause a new render. Use it for things that only your handlers and effects need: the id of a timer, or an element that should get the focus. Anything that the page shows has to be state, or the page won't update when it changes.

## Explain it

Answer out loud before you open the points: **why can't you call a hook inside an `if`?**

<details>
<summary>What a good answer covers</summary>

- React keeps a component's hooks in a list and matches them by the order of the calls, not by name.
- If one call is skipped, every hook after it gets the wrong state.
- So call hooks at the top level, before any early `return`, and put the condition inside the hook or in what you pass to it.
- `use` is the exception. It can be called inside an `if` or a loop.

</details>
