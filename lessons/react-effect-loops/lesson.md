> An **infinite effect loop** is an effect that sets state, which causes a render in which one of the effect's own dependencies has changed. So the effect runs again, without end.

You notice it when the fan spins up and the network tab fills with the same request.

The usual cause is an object or a function in the dependency array, the list at the end of `useEffect`. It looks the same each time, and it's a new one on every render.

```tsx
import { render } from '@testing-library/react';
import { useEffect, useState } from 'react';

let requests = 0;

function Results({ city }: { city: string }) {
  const [found, setFound] = useState<string[]>([]);
  const filter = { city, limit: 10 };

  useEffect(() => {
    requests += 1;
    if (requests > 5) return; // Only here so that the example ends.
    setFound([`a room in ${filter.city}`]);
  }, [filter]);

  return <p>{found.join()}</p>;
}

render(<Results city="Porto" />);
console.log(`${requests} requests for one city`);
```

```output
6 requests for one city
```

React compares each value in the array with `Object.is`. `{ city: 'Porto' }` made in this render isn't the object from the last one, so React sees a change.

## Depend on the plain values

Make the object inside the effect, and list what it's made from. Text and numbers are compared by what they are.

```tsx
import { render } from '@testing-library/react';
import { useEffect, useState } from 'react';

let requests = 0;

function Results({ city }: { city: string }) {
  const [found, setFound] = useState<string[]>([]);

  useEffect(() => {
    const filter = { city, limit: 10 };
    requests += 1;
    setFound([`a room in ${filter.city}`]);
  }, [city]);

  return <p>{found.join()}</p>;
}

const { rerender } = render(<Results city="Porto" />);
rerender(<Results city="Porto" />);
rerender(<Results city="Faro" />);
console.log(`${requests} requests for two cities`);
```

```output
2 requests for two cities
```

If the object comes in as a prop, take out the parts you need first: `const { city, limit } = filter`. If it's a function, move it into the effect, or outside the component when it uses no props or state. `useMemo` and `useCallback` also work, and are the last thing to try.

## An effect that feeds itself

The other loop is an effect that sets the state it depends on. `useEffect(() => setSeconds(seconds + 1), [seconds])` never stops: each run changes `seconds`, and that starts the next one.

Here is a clock done right. It changes the state only when a tick comes in, and it never reads `seconds`.

```tsx
import { act, render, screen } from '@testing-library/react';
import { useEffect, useState } from 'react';

function Clock({ ticks }: { ticks: EventTarget }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    console.log('start listening');
    const tick = () => setSeconds((current) => current + 1);
    ticks.addEventListener('tick', tick);
    return () => ticks.removeEventListener('tick', tick);
  }, [ticks]);

  return <p>{seconds} s</p>;
}

const ticks = new EventTarget();
render(<Clock ticks={ticks} />);
act(() => void ticks.dispatchEvent(new Event('tick')));
act(() => void ticks.dispatchEvent(new Event('tick')));
console.log(screen.getByText(/s$/).textContent);
```

```output
start listening
2 s
```

It started listening once. With `setSeconds(seconds + 1)` inside `tick`, `seconds` would belong in the array. That wouldn't loop, but the effect would stop and start again on every tick.

(`EventTarget` stands in for a timer here, and `act` makes React finish rendering before the example goes on.)

## A value you want to read and not react to

Sometimes an effect needs the latest value of something, and shouldn't run again when it changes. A chat reconnects when the room changes, and not when you mute it. `useEffectEvent`, new in React 19.2, is made for this. Wrap the part that only reads in it, call it from the effect, and leave it out of the array.

Don't get there by deleting things from the array or by silencing the lint rule. That swaps a loop you can see for a stale closure: an effect that quietly works with an old value.
