An effect keeps something outside React in step with your component: a timer, a subscription, a request. It runs after React has updated the page.

The array at the end lists the values the effect uses. When one of them changes, React cleans up the old effect and runs a new one.

```tsx
import { render } from '@testing-library/react';
import { useEffect } from 'react';

function Room({ name }: { name: string }) {
  useEffect(() => {
    console.log(`join ${name}`);
    return () => console.log(`leave ${name}`);
  }, [name]);
  return <h1>{name}</h1>;
}

const { rerender, unmount } = render(<Room name="kitchen" />);
rerender(<Room name="kitchen" />);
rerender(<Room name="garden" />);
unmount();
```

```output
join kitchen
leave kitchen
join garden
leave garden
```

The second draw had the same name, so nothing happened. Every join has its leave. If you can say what the effect starts, the function you return should stop it.

- `[name]` runs it when `name` changes.
- `[]` runs it once, after the component first appears.
- No array at all runs it after every draw. That's rarely what you want.

While you develop, `StrictMode` runs each new effect, cleans it up and runs it again. If that breaks something, the cleanup is missing or incomplete.

## Don't leave values out

Every value from the component that the effect uses belongs in the array. Leave one out and the effect goes on using the value from an old draw.

```tsx
import { act, render } from '@testing-library/react';
import { useEffect } from 'react';

function Reminder({ text }: { text: string }) {
  useEffect(() => {
    const timer = setInterval(() => console.log(text), 100);
    return () => clearInterval(timer);
  }, []); // text is missing

  return <p>{text}</p>;
}

const { rerender, unmount } = render(<Reminder text="drink water" />);
rerender(<Reminder text="stand up" />);
await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
unmount();
```

```output
drink water
```

The page says "stand up" and the reminder still says "drink water". The lint rule `react-hooks/exhaustive-deps` finds this for you. Fix the code it points at. Switching the rule off only hides the problem.

## Loading data

When a request depends on a prop, the prop can change before the answer arrives. Use the cleanup to tell the request that it's out of date.

```tsx
import { render, screen } from '@testing-library/react';
import { useEffect, useState } from 'react';

const population: Record<string, string> = { Oslo: '0.7 million', Tokyo: '14 million' };
const delays: Record<string, number> = { Oslo: 100, Tokyo: 20 };

async function fetchPopulation(city: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, delays[city]));
  return population[city] ?? 'unknown';
}

function City({ name }: { name: string }) {
  const [people, setPeople] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    setPeople(null);
    fetchPopulation(name).then((answer) => {
      console.log(`${name} answered, ${isCurrent ? 'used' : 'ignored'}`);
      if (isCurrent) setPeople(answer);
    });
    return () => {
      isCurrent = false;
    };
  }, [name]);

  return <p>{people === null ? 'Loading' : `${name}: ${people}`}</p>;
}

const { rerender } = render(<City name="Oslo" />);
rerender(<City name="Tokyo" />);
console.log((await screen.findByText(/million/)).textContent);
await new Promise((resolve) => setTimeout(resolve, 150));
console.log(screen.getByText(/million/).textContent);
```

```output
Tokyo answered, used
Tokyo: 14 million
Oslo answered, ignored
Tokyo: 14 million
```

Oslo's answer came last and was ignored. Without the flag, the page would say Tokyo and show nothing about Tokyo. In a real project a library such as TanStack Query does this, and handles errors, retries and caching as well.

## You might not need one

- **To work something out from props or state**, do it while drawing.
- **To respond to a click**, do it in the click handler. An effect knows that something changed. The handler knows why.
- **To reset a form when the person changes**, give the form a `key`. The next lesson is about that.
