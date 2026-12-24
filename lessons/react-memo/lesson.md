> **Memoization** is keeping the result of earlier work and reusing it while the inputs stay the same. In React, `memo` does it for a component, `useMemo` for a value and `useCallback` for a function.

When a component's state changes, React renders it again, and then every component inside it, whether or not their props changed. That's normal and usually fast. Calling a function is cheap, and React only touches the page where the result is different.

When one of them really is slow, `memo` tells React to skip it if its props are the same as last time. React compares each prop with `Object.is` and doesn't look inside objects, which is called a **shallow comparison**. An object or a function made during the render is new every time, so it never counts as the same.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { memo, useCallback, useState } from 'react';

interface ChartProps {
  name: string;
  onPick: () => void;
}

const Chart = memo(function Chart({ name }: ChartProps) {
  console.log(`  ${name} renders`);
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

console.log('first render');
render(<Dashboard />);
console.log('after a click');
fireEvent.click(screen.getByRole('button'));
```

```output
first render
  new function each time renders
  same function renders
after a click
  new function each time renders
```

`memo` did nothing for the first chart. Its props looked the same to us, but `onPick` was a different function. `useCallback` keeps one function between renders, and `useMemo` does the same for a value you worked out.

## Try moving things first

Often you don't need any of those. If the state is only used in one corner, put it in a component for that corner, and let the slow part be passed in as `children`.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactNode } from 'react';

function SlowReport() {
  console.log('the report renders');
  return <p>Report</p>;
}

function Panel({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  console.log(`the panel renders, open: ${isOpen}`);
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
the panel renders, open: true
the report renders
the panel renders, open: false
```

`<SlowReport />` was made outside `Panel`. When `Panel` renders again it gets the very same `children` as before, so React leaves them alone.

## What it costs

React has to keep the old result and compare the inputs on every render. That's wasted when the props change every time anyway. A dependency missing from `useMemo` or `useCallback` also gives you an old value.

## Before you optimize

1. Measure with the Profiler in React's developer tools. Guesses are usually wrong.
2. Check whether the project uses the React Compiler. It adds this kind of caching when the code is built, and most hand-written `memo`, `useMemo` and `useCallback` become unnecessary.
3. For a very long list, render only the rows on the screen. No amount of `memo` makes 10,000 rows cheap to create.

## Explain it

Answer out loud before you open the points: **you wrapped a component in `memo`, and it still renders every time. Why?**

<details>
<summary>What a good answer covers</summary>

- One of its props is a new object, array or function on each render, and the comparison is shallow.
- `useCallback` keeps the function and `useMemo` keeps the value, so the prop stays the same.
- `children` is a prop too, and JSX written in the parent is a new object each time.
- `memo` doesn't stop a render caused by the component's own state or by a context it reads.
- Often moving the state down, or passing the slow part as `children`, solves it without `memo`.
- If the project uses the React Compiler, it adds this memoization when the code is built.

</details>
