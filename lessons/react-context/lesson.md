> **Context** is React's way to give a value to every component below a provider, without passing it through the props of all the ones in between.

Passing a prop through components that don't use it, only so that one far below can, is called **prop drilling**. Context avoids it.

You make one with `createContext`, put `<Theme value={...}>` around part of the page, and read it anywhere inside with `use(Theme)`. The part that gives the value is the provider. Context suits things many places need and that seldom change: the theme, the language, who is signed in.

When the value changes, every component that reads it renders again, even if it's wrapped in `memo`. And "changes" means a different object.

The example has two contexts with the same name in them. `Loose` gets a new object on each render, and `Steady` keeps the same one with `useMemo`.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { createContext, memo, use, useMemo, useState, type ReactNode } from 'react';

const Loose = createContext({ name: '' });
const Steady = createContext({ name: '' });

const LooseName = memo(function LooseName() {
  console.log(`  loose: ${use(Loose).name}`);
  return null;
});
const SteadyName = memo(function SteadyName() {
  console.log(`  steady: ${use(Steady).name}`);
  return null;
});

function Providers({ children }: { children: ReactNode }) {
  const [clicks, setClicks] = useState(0);
  const [name] = useState('Ines');
  const steady = useMemo(() => ({ name }), [name]);
  return (
    <>
      <button onClick={() => setClicks(clicks + 1)}>{clicks}</button>
      <Loose value={{ name }}>
        <Steady value={steady}>{children}</Steady>
      </Loose>
    </>
  );
}

console.log('first render');
render(
  <Providers>
    <LooseName />
    <SteadyName />
  </Providers>,
);
console.log('after a click that changes neither');
fireEvent.click(screen.getByRole('button'));
```

```output
first render
  loose: Ines
  steady: Ines
after a click that changes neither
  loose: Ines
```

The name never changed, and still everyone who reads `Loose` had to render. `use(Context)` is the newer way to write `useContext(Context)`, and can also be called inside an `if`.

## Split what changes from what doesn't

Often the same context holds a value and the function that changes it. A component that only needs the function then renders again for every new value. Give them a context each. The setter from `useState` and `dispatch` from `useReducer` are always the same function.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { createContext, use, useState, type ReactNode } from 'react';

const Count = createContext(0);
const AddOne = createContext<() => void>(() => {});

function CountProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const [addOne] = useState(() => () => setCount((current) => current + 1));
  return (
    <Count value={count}>
      <AddOne value={addOne}>{children}</AddOne>
    </Count>
  );
}

function Total() {
  const count = use(Count);
  console.log(`total renders: ${count}`);
  return <p>{count}</p>;
}

function AddButton() {
  const addOne = use(AddOne);
  console.log('button renders');
  return <button onClick={addOne}>Add</button>;
}

render(
  <CountProvider>
    <Total />
    <AddButton />
  </CountProvider>,
);
fireEvent.click(screen.getByRole('button'));
```

```output
total renders: 0
button renders
total renders: 1
```

## Do you need it?

- **Two levels down**: pass a prop. It's plain to see where the value comes from.
- **Many levels that don't use it**: try passing a finished piece as `children` first. The component at the top can then give it the value directly.
- **Data from a server**: use a library such as TanStack Query. It shares and also caches, reloads and handles errors.
- **State that changes often and is read in many places**, such as an editor's document: use a small store such as Zustand. A component there picks the part it needs, and renders only when that part changes.

Put the provider as low as you can. State that only the checkout uses doesn't belong around the whole application.

## Explain it

Answer out loud before you open the points: **what does context solve, and what does it cost?**

<details>
<summary>What a good answer covers</summary>

- It gives a value to components far below without prop drilling.
- Every component that reads it renders again when the value changes, and `memo` doesn't prevent that.
- An object made in the provider's render counts as a change each time. `useMemo` keeps it the same.
- Splitting it in two helps: one context for the value, one for the function that changes it.
- It passes a value on. The state itself still lives in `useState` or `useReducer`.

</details>
