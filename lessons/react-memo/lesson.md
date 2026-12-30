> **Memoization** is the technique of keeping the result of earlier work and reusing it while the inputs stay the same. In React, `memo` does this for a component, `useMemo` for a value and `useCallback` for a function.

When a component's state changes, React re-renders that component, and then every component inside it, whether their props changed or not. Most of the time that's fine. Calling a function is cheap, and React only touches the page where the result is different.

It becomes a problem when one of those components is slow, and something fast, such as typing, makes it re-render again and again. `memo` tells React to skip a component when its props are the same as last time. Whether that works depends on what "the same" means: React compares each prop with `Object.is` and doesn't look inside objects, which is called a **shallow comparison**.

A power company shows its customers how much electricity they used in each hour. They can click an hour and write a note about it. The chart is slow, so somebody wrapped it in `memo`:

```tsx UsageChart.tsx
import { memo } from 'react';

interface UsageChartProps {
  usage: number[];
  onPick: (hour: number) => void;
}

export const UsageChart = memo(function UsageChart({ usage, onPick }: UsageChartProps) {
  console.log('the chart renders');
  return usage.map((kilowattHours, hour) => (
    <button key={hour} onClick={() => onPick(hour)}>
      {kilowattHours} kWh
    </button>
  ));
});
```

```tsx UsagePage.tsx
import { useState } from 'react';
import { UsageChart } from './UsageChart';

export function UsagePage({ usage }: { usage: number[] }) {
  const [hour, setHour] = useState(0);
  const [note, setNote] = useState('');

  const pickHour = (picked: number) => {
    setHour(picked);
    setNote('');
  };

  return (
    <>
      <UsageChart usage={usage} onPick={pickHour} />
      <label>
        Note for {hour}:00 <input value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { UsagePage } from './UsagePage';

const page = await open(<UsagePage usage={[2, 5, 3]} />);
await page.type('W', 'Note for 0:00');
await page.type('Wa', 'Note for 0:00');
```

```output
Open the page
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 ""
Type "W" into "Note for 0:00"
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "W"
Type "Wa" into "Note for 0:00"
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "Wa"
```

The chart still renders with every key. `usage` is the same array each time, but `pickHour` is created again whenever `UsagePage` renders, so for React it's a different function. `useCallback` keeps the function between renders:

```diff UsagePage.tsx
-import { useState } from 'react';
+import { useCallback, useState } from 'react';
@@
-  const pickHour = (picked: number) => {
+  const pickHour = useCallback((picked: number) => {
     setHour(picked);
     setNote('');
-  };
+  }, []);
```

```output
Open the page
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 ""
Type "W" into "Note for 0:00"
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "W"
Type "Wa" into "Note for 0:00"
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "Wa"
```

`useMemo` does the same for an object or an array that you calculate while rendering. Both take a list of dependencies, as an effect does. If you leave one out, you get an old value.

`memo` only looks at props. The component still renders when its own state changes, or a context that it reads. And if you pass it `children`, those are a prop as well: JSX written in the parent is a new object each time.

## Move the state first

Often you don't need any of these. The page rendered with every key because it holds the text of the note. If the field keeps the text itself, nothing else has to render. `SlowChart`, which isn't shown here, is the same chart without `memo`:

```tsx NoteField.tsx
import { useState } from 'react';

export function NoteField({ hour }: { hour: number }) {
  const [note, setNote] = useState('');

  return (
    <label>
      Note for {hour}:00 <input value={note} onChange={(event) => setNote(event.target.value)} />
    </label>
  );
}
```

```tsx UsagePage.tsx
import { useState } from 'react';
import { NoteField } from './NoteField';
import { SlowChart } from './SlowChart';

export function UsagePage({ usage }: { usage: number[] }) {
  const [hour, setHour] = useState(0);

  return (
    <>
      <SlowChart usage={usage} onPick={setHour} />
      <NoteField key={hour} hour={hour} />
    </>
  );
}
```

```tsx hidden SlowChart.tsx
interface SlowChartProps {
  usage: number[];
  onPick: (hour: number) => void;
}

export function SlowChart({ usage, onPick }: SlowChartProps) {
  console.log('the chart renders');
  return usage.map((kilowattHours, hour) => (
    <button key={hour} onClick={() => onPick(hour)}>
      {kilowattHours} kWh
    </button>
  ));
}
```

```tsx hidden
import { open } from '../page';
import { UsagePage } from './UsagePage';

const page = await open(<UsagePage usage={[2, 5, 3]} />);
await page.type('W', 'Note for 0:00');
await page.type('Wa', 'Note for 0:00');
await page.click('5 kWh');
```

```output
Open the page
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 ""
Type "W" into "Note for 0:00"
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "W"
Type "Wa" into "Note for 0:00"
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 0:00 "Wa"
Click "5 kWh"
  Console: the chart renders
  Page: [2 kWh] [5 kWh] [3 kWh] Note for 1:00 ""
```

Typing doesn't render the chart anymore. It only renders when someone picks another hour, because that changes the state of the page. The [key](/lessons/react-keys) then gives the new hour an empty field, which `pickHour` did before.

When the component with the state goes around the slow one, such as a panel that opens and closes, pass the slow one in as `children`: `<Panel><SlowChart … /></Panel>`. The panel gets the same `children` as before when its own state changes, so React doesn't re-render them.

## Before you optimize

1. **Measure first**, with the Profiler in React's developer tools. It shows which components render and how long each one takes, and that's often not the one you suspected.
2. **Check whether the project uses the React Compiler.** It adds memoization when the code is built, so hand-written `memo`, `useMemo` and `useCallback` are rarely needed.
3. **Render less.** For a very long list, only render the rows that are visible. `memo` doesn't help when 10,000 rows are created for the first time.

Memoization isn't free. React keeps the old result in memory and compares the inputs on every render, and the next person has to read the extra code. With a prop that changes every time anyway, you pay for it and get nothing.

## Explain it

Answer out loud before you open the points: **you wrapped a component in `memo`, and it still re-renders every time. Why?**

<details>
<summary>What a good answer covers</summary>

- One of its props is a new object, array or function on each render, and the comparison is shallow.
- `useCallback` keeps the function and `useMemo` keeps the value, so the prop stays the same.
- `children` is a prop too, and JSX written in the parent is a new object each time.
- `memo` doesn't stop a re-render caused by the component's own state or by a context it reads.
- Often moving the state down, or passing the slow part as `children`, solves it without `memo`.
- If the project uses the React Compiler, it adds this memoization when the code is built.

</details>
