> **Context** is React's way of giving a value to every component below a **provider**, without passing it through the props of all the components in between.

Some values are needed nearly everywhere: the theme, the language, who is signed in. With props, each of them has to go through every layer of the page, also through components that have no use for it. That's called **prop drilling**, and it means that adding one value changes ten files.

Context has a cost that props don't have. When the value changes, every component that reads it renders again, even one that's wrapped in `memo`. And "changes" is measured with `Object.is`, so a new object counts as a change, even with the same data in it.

An online shop keeps the account of the person who is signed in, with a name and a language, in a context. The provider is part of the layout, which also has a button for the menu:

```tsx AccountContext.ts
import { createContext } from 'react';

export const AccountContext = createContext({ name: 'Guest', language: 'en' });
```

```tsx Layout.tsx
import { useState, type ReactNode } from 'react';
import { AccountContext } from './AccountContext';

interface LayoutProps {
  name: string;
  language: string;
  children: ReactNode;
}

export function Layout({ name, language, children }: LayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <AccountContext value={{ name, language }}>
      <button onClick={() => setIsMenuOpen(!isMenuOpen)}>Menu</button>
      {isMenuOpen && <p>Orders, Returns, Sign out</p>}
      {children}
    </AccountContext>
  );
}
```

```tsx Greeting.tsx
import { use } from 'react';
import { AccountContext } from './AccountContext';

export function Greeting() {
  const { name } = use(AccountContext);
  console.log('the greeting renders');
  return <p>Hello, {name}</p>;
}
```

```tsx hidden
import { open } from '../page';
import { Greeting } from './Greeting';
import { Layout } from './Layout';

const page = await open(
  <Layout name="Ines" language="pt">
    <Greeting />
  </Layout>,
);
await page.click('Menu');
```

```output
Open the page
  Console: the greeting renders
  Page:
    [Menu]
    Hello, Ines
Click "Menu"
  Console: the greeting renders
  Page:
    Orders, Returns, Sign out
    Hello, Ines
```

`Greeting` can be anywhere inside `Layout`, and no component in between has to know about the account. A component outside of any provider gets the value from `createContext`, which is the guest. `use(AccountContext)` is the newer way to write `useContext(AccountContext)`, and it can also be called inside an `if`.

The output also shows the cost. Opening the menu has nothing to do with the account, and `Greeting` rendered again. The state of `Layout` changed, so `Layout` rendered and created a new object for the context. With `useMemo`, the object stays the same until the name or the language changes:

```diff Layout.tsx
-import { useState, type ReactNode } from 'react';
+import { useMemo, useState, type ReactNode } from 'react';
@@
   const [isMenuOpen, setIsMenuOpen] = useState(false);
+  const account = useMemo(() => ({ name, language }), [name, language]);

   return (
-    <AccountContext value={{ name, language }}>
+    <AccountContext value={account}>
```

```output
Open the page
  Console: the greeting renders
  Page:
    [Menu]
    Hello, Ines
Click "Menu"
  Page:
    Orders, Returns, Sign out
    Hello, Ines
```

One greeting doesn't matter. On a page where hundreds of components read the context, it does.

## Separate the value from the function that changes it

Context only passes a value on. The state itself still lives in a component, in `useState` or `useReducer`. When components below should be able to change it, they need the setter as well.

Put the setter in a context of its own. A component that only changes the value then doesn't render when the value changes, because React always returns the same setter. This app lets people switch between a light and a dark theme:

```tsx ThemeProvider.tsx
import { createContext, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';

export const ThemeContext = createContext<Theme>('light');
export const SetThemeContext = createContext<(theme: Theme) => void>(() => {});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  return (
    <ThemeContext value={theme}>
      <SetThemeContext value={setTheme}>{children}</SetThemeContext>
    </ThemeContext>
  );
}
```

```tsx Article.tsx
import { use } from 'react';
import { ThemeContext } from './ThemeProvider';

export function Article() {
  const theme = use(ThemeContext);
  console.log('the article renders');
  return <article className={theme}>An article in the {theme} theme</article>;
}
```

```tsx DarkButton.tsx
import { use } from 'react';
import { SetThemeContext } from './ThemeProvider';

export function DarkButton() {
  const setTheme = use(SetThemeContext);
  console.log('the button renders');
  return <button onClick={() => setTheme('dark')}>Dark theme</button>;
}
```

```tsx hidden
import { open } from '../page';
import { Article } from './Article';
import { DarkButton } from './DarkButton';
import { ThemeProvider } from './ThemeProvider';

const page = await open(
  <ThemeProvider>
    <DarkButton />
    <Article />
  </ThemeProvider>,
);
await page.click('Dark theme');
```

```output
Open the page
  Console: the button renders
  Console: the article renders
  Page:
    [Dark theme]
    An article in the light theme
Click "Dark theme"
  Console: the article renders
  Page: An article in the dark theme
```

## Do you need it?

Context makes a component harder to reuse and to test, because it only works below its provider. Often there's something simpler:

- **For one or two levels**, pass a prop. Everybody can see where the value comes from.
- **For more levels that don't use it**, pass a finished element as `children`. The component at the top creates it and can give it the value directly.
- **For data from a server**, use a library such as TanStack Query, which shares it and also takes care of caching, reloading and errors.
- **For state that changes often and is read in many places**, such as the document in an editor, use a small store such as Zustand. A component picks the part it needs, and renders only when that part changes.

When you do use context, put the provider as low as you can. State that only the checkout needs doesn't belong around the whole application.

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
