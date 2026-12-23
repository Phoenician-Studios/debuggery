When a component's state changes, React calls it again, and then calls every component inside it, whether or not their props changed. That's normal and usually fast. Calling a function is cheap, and React only touches the page where the result is different.

When one of them really is slow, `memo` tells React to skip it if its props are the same as last time. The same means `Object.is` again, so an object or a function made during the draw is new every time.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { memo, useCallback, useState } from 'react';

interface ChartProps {
  name: string;
  onPick: () => void;
}

const Chart = memo(function Chart({ name }: ChartProps) {
  console.log(`  ${name} draws`);
  return null;
});

function Dashboard() {
  const [count, setCount] = useState(0);
  const pick = useCallback(() => {}, []);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>{count}</button>
      <Chart name="new function each time" onPick={() => {}} />
      <Chart name="same function" onPick={pick} />
    </>
  );
}

console.log('first draw');
render(<Dashboard />);
console.log('after a click');
fireEvent.click(screen.getByRole('button'));
```

```output
first draw
  new function each time draws
  same function draws
after a click
  new function each time draws
```

`memo` did nothing for the first chart. Its props looked the same to us, but `onPick` was a different function. `useCallback` keeps one function between draws, and `useMemo` does the same for a value you worked out.

## Try moving things first

Often you don't need any of those. If the state is only used in one corner, put it in a component for that corner, and let the slow part be passed in as `children`.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactNode } from 'react';

function SlowReport() {
  console.log('the report draws');
  return <p>Report</p>;
}

function Panel({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  console.log(`the panel draws, open: ${isOpen}`);
  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
      <div hidden={!isOpen}>{children}</div>
    </>
  );
}

render(
  <Panel>
    <SlowReport />
  </Panel>,
);
fireEvent.click(screen.getByRole('button'));
```

```output
the panel draws, open: true
the report draws
the panel draws, open: false
```

`<SlowReport />` was made outside `Panel`. When `Panel` draws again it gets the very same `children` as before, so React leaves them alone.

## Before you optimize

1. Measure with the Profiler in React's developer tools. Guesses are usually wrong.
2. Check whether the project uses the React Compiler. It adds this kind of caching when the code is built, and most hand-written `memo`, `useMemo` and `useCallback` become unnecessary.
3. For a very long list, draw only the rows on the screen. No amount of `memo` makes 10,000 rows cheap to create.

In an interview, "I'd measure first" followed by the reason `memo` can fail is a stronger answer than wrapping everything.
