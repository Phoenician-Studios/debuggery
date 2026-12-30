> An **infinite effect loop** is an effect that sets state, which causes a render in which one of the effect's own dependencies has changed. So the effect runs again, and it never stops.

The page itself often looks right, so a loop like this can get through a review. You see it in the network tab, where the same request appears again and again. With many visitors, the server gets thousands of requests that nobody needs.

A common cause is an object, an array or a function among the dependencies. It holds the same data in every render, but it's created again each time. React compares every dependency with its previous value using `Object.is`, and two objects are never the same one, whatever is in them.

A hotel shows the rooms that are free in a city. `fetchRooms` asks the server for them, which takes 100 ms:

```tsx FreeRooms.tsx
import { useEffect, useState } from 'react';
import { fetchRooms } from './api';

export function FreeRooms({ city }: { city: string }) {
  const [rooms, setRooms] = useState<string[]>([]);
  const filter = { city, limit: 10 };

  useEffect(() => {
    fetchRooms(filter).then(setRooms);
  }, [filter]);

  return <p>Free: {rooms.join(', ')}</p>;
}
```

```tsx hidden api.ts
import { sent } from '../page';

export function fetchRooms(filter: { city: string; limit: number }): Promise<string[]> {
  sent(`GET /rooms?city=${filter.city}&limit=${filter.limit}`);
  return new Promise((resolve) => setTimeout(() => resolve(['Attic', 'Garden room']), 100));
}
```

```tsx hidden
import { open } from '../page';
import { FreeRooms } from './FreeRooms';

const page = await open(<FreeRooms city="Porto" />);
await page.wait(100);
await page.wait(300);
```

```output
Open the page
  Request: GET /rooms?city=Porto&limit=10
  Page: Free:
Wait 100 ms
  Request: GET /rooms?city=Porto&limit=10
  Page: Free: Attic, Garden room
Wait 300 ms
  Request: GET /rooms?city=Porto&limit=10
  Request: GET /rooms?city=Porto&limit=10
  Request: GET /rooms?city=Porto&limit=10
  Page: (no change)
```

The page was right after the first response. But that response changed the state, the state caused a render, the render created a new `filter`, and a new `filter` starts the effect again. The lint rule `react-hooks/exhaustive-deps` warns about an object like this one, because it makes the dependencies change on every render.

## Depend on plain values

Strings, numbers and booleans are compared by what they are. Create the object inside the effect, and list the values that it's made from:

```diff FreeRooms.tsx
-  const filter = { city, limit: 10 };

   useEffect(() => {
+    const filter = { city, limit: 10 };
     fetchRooms(filter).then(setRooms);
-  }, [filter]);
+  }, [city]);
```

```output
Open the page
  Request: GET /rooms?city=Porto&limit=10
  Page: Free:
Wait 100 ms
  Page: Free: Attic, Garden room
Wait 300 ms
  Page: (no change)
```

Now the effect runs again only when the city changes. If that can happen while a response is on its way, the effect also has to ignore the one that comes too late, as [Effects](/lessons/react-effects) shows.

What to do depends on where the object or function comes from:

- **An object from a prop:** take out the values you need first, `const { city, limit } = filter`, and depend on those.
- **A function that only the effect uses:** move it into the effect. If it uses no props or state, move it out of the component.
- **Something that several places need:** keep the same object between renders with `useMemo`, or the same function with `useCallback`.

## An effect that feeds itself

An effect can also depend on the very state that it sets. `useEffect(() => setSeconds(seconds + 1), [seconds])` never stops, because each run changes `seconds`, and that starts the next one.

The way out is an effect that sets the state without reading it. This stopwatch passes an updater function to the setter, so `seconds` doesn't belong in the array:

```tsx Stopwatch.tsx
import { useEffect, useState } from 'react';

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    console.log('start the timer');
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return <p>{seconds} s</p>;
}
```

```tsx hidden
import { open } from '../page';
import { Stopwatch } from './Stopwatch';

const page = await open(<Stopwatch />);
await page.wait(3000);
```

```output
Open the page
  Console: start the timer
  Page: 0 s
Wait 3000 ms
  Page: 3 s
```

The timer started once. With `setSeconds(seconds + 1)`, the effect would need `seconds` as a dependency. That's not an endless loop, but it would stop the timer and start a new one every second.

## Read a value without reacting to it

Sometimes an effect needs the latest value of something, and shouldn't run again when it changes. A chat has to reconnect when someone opens another room, but not when they mute it. The effect still needs to know whether the chat is muted, to decide if a message makes a sound.

`useEffectEvent`, new in React 19.2, is made for this. It takes the part of the code that only reads, and returns a function that always sees the latest values. Call that function inside the effect, and leave it out of the array.

Don't solve it by deleting a value from the array or by switching off the lint rule. You'd trade a loop that you can see for a stale closure, which is an effect that quietly works with an old value.

## Explain it

Answer out loud before you open the points: **what makes an effect run in an endless loop, and how do you fix it?**

<details>
<summary>What a good answer covers</summary>

- The effect sets state, and that causes a render in which one of its own dependencies has changed. So the effect runs again.
- The dependency is often an object, an array or a function that's created in every render. React compares with `Object.is`, so a new object counts as a change, whatever is in it.
- Create the object inside the effect, and depend on the strings and numbers that it's made from. If several places need it, keep the same one with `useMemo` or `useCallback`.
- If the effect depends on the state that it sets, pass an updater function to the setter. Then it doesn't have to read the state.
- Don't leave out a dependency or switch off the lint rule. That gives you a stale closure.

</details>
