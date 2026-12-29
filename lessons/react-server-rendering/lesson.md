> **Server-side rendering** (SSR) is the technique in which a server creates a page's HTML, so that the browser can show it before any JavaScript has run. **Hydration** is the step after that: React runs in the browser and attaches itself to the elements that are already there.

A React app without a server sends a nearly empty page and a script. The browser downloads the script, runs it, loads the data, and only then has something to show. That's **client-side rendering** (CSR), and on a slow phone it can mean several seconds of white screen.

Rendering on the server shows the content sooner, but it brings a new problem. The same component now runs in two places that know different things, and both have to come to the same result. Many bugs in this area are cases where they don't.

## From HTML to a page that works

The app for a photo exhibition shows a button with the number of likes. The component is written like any other:

```tsx LikeButton.tsx
import { useState } from 'react';

export function LikeButton({ count }: { count: number }) {
  const [likes, setLikes] = useState(count);

  return <button onClick={() => setLikes(likes + 1)}>{`${likes} likes`}</button>;
}
```

```tsx hidden
import { openFromServer } from '../page';
import { LikeButton } from './LikeButton';

const page = await openFromServer(<LikeButton count={4} />);
await page.click('4 likes');
await page.hydrate();
await page.click('4 likes');
```

```output
Open the page
  HTML from the server: <button>4 likes</button>
  Page: [4 likes]
Click "4 likes"
  Page: (no change)
Hydrate the page
  Page: (no change)
Click "4 likes"
  Page: [5 likes]
```

The HTML has no trace of `onClick`, because a function can't be sent as HTML. The first click therefore did nothing. During hydration, React ran `LikeButton` again in the browser, kept the button that was already on the page, and connected the click to it.

So there's a moment when the page looks ready and isn't. The more JavaScript the page needs, the longer that moment lasts, because all of it has to be downloaded and run first. Effects never run on the server, only in the browser after hydration.

A framework such as Next.js does both halves for you. Without one, the server calls a function such as `renderToPipeableStream`, and the browser calls `hydrateRoot`.

## Both sides have to agree

React expects the first render in the browser to give exactly the HTML that the server sent. When it doesn't, that's a **hydration mismatch**.

This greeting looks for the visitor's name in the browser's storage. The server has no storage, so the code checks where it's running:

```tsx Greeting.tsx
export function Greeting() {
  const name = typeof window === 'undefined' ? null : localStorage.getItem('name');
  return <p>{name ? `Welcome back, ${name}` : 'Welcome'}</p>;
}
```

```tsx hidden
import type { ComponentType } from 'react';
import { openFromServer } from '../page';
import { Greeting } from './Greeting';

localStorage.setItem('name', 'Ana');
const NamedGreeting: ComponentType<{ name: string }> = Greeting;
const page = await openFromServer(<NamedGreeting name="Ana" />);
await page.hydrate();
```

```output
Open the page
  HTML from the server: <p>Welcome</p>
  Page: Welcome
Hydrate the page
  React: Hydration failed because the server rendered text didn't match the client. As a result this tree will be regenerated on the client.
  Page: Welcome back, Ana
```

The page ends up right, but React threw the server's HTML away and created the page again, so the work on the server was wasted. It does this up to the nearest `Suspense`, and keeps the rest of the page.

The best fix is to give the server what it needs. A [cookie](/lessons/cookies) is sent with every request, and `localStorage` isn't. If the name is in a cookie, the server can read it and pass it on, and both sides render with the same prop:

```diff Greeting.tsx
-export function Greeting() {
-  const name = typeof window === 'undefined' ? null : localStorage.getItem('name');
+export function Greeting({ name }: { name?: string }) {
```

```output
Open the page
  HTML from the server: <p>Welcome back, Ana</p>
  Page: Welcome back, Ana
Hydrate the page
  Page: (no change)
```

These are common causes of a mismatch:

- The current time, a random number, or a date in the visitor's time zone or language.
- A check such as `typeof window !== 'undefined'` in the code that renders.
- Something only the browser knows, such as `localStorage` or the width of the window.
- Invalid HTML, such as a `<div>` inside a `<p>`. The browser repairs it, and then it isn't what React expects.

When the server can't know the answer, there are other ways:

- **Render the same thing first and change it afterward**, in an effect or with `useSyncExternalStore`, which takes a separate value for the server. The visitor may see the change.
- **Accept the difference** for one text that always differs, such as a time. With `suppressHydrationWarning`, React keeps the server's text and doesn't warn.
- **Leave a part out on the server**, such as a map. React 19.3 has `use(browser())` for that. The server then sends the fallback of the nearest `Suspense`.

A mismatch in an attribute, such as a class, isn't repaired. React keeps the server's value, says so only during development, and the page stays wrong. That's why every mismatch deserves a fix, even when the page looks right to you.

## Where to create the HTML

| Way                              | Created            | What it costs                          |
| -------------------------------- | ------------------ | -------------------------------------- |
| Client-side rendering            | In the browser     | An empty page until the script has run |
| Server-side rendering            | For each request   | A server that works on every visit     |
| **Static site generation** (SSG) | Once, in the build | A change needs a new build             |

Client-side rendering suits tools behind a sign-in, where people stay for a while. Server-side rendering suits pages that differ for each visitor. Static generation suits articles and documentation, and it's usually the fastest of the three, because a CDN can send the finished page from a place nearby.

Frameworks mix these ways. Next.js can create a static page again after a set time, which it calls **incremental static regeneration**. With **streaming**, the server doesn't wait for the slowest part either. It sends the page with the fallback of each `Suspense`, and the rest as soon as it's ready.

In an interview, connect the choice to what a visitor notices, and use the names of the [measurements](/lessons/browser-rendering). HTML from a server improves **First Contentful Paint** (FCP), the moment when the first text or image appears. The work of hydration can make **Interaction to Next Paint** (INP) worse, which is how long the page takes to react to a click or a key.

People often name search engines as the reason for rendering on the server. Google does run JavaScript, but later than it reads the HTML. Many other programs, such as those that show a preview of a link, don't run it at all.

## Server Components

With hydration, the code of every component goes to the browser, even of one that only shows text. A **Server Component** avoids that. It runs only on the server or during the build, and the browser gets its result instead of its code. It can read from the database directly, and it can be an `async` function.

What it can't do is anything that needs the browser: state, effects and event handlers. For those, you need a **Client Component**, in a file that starts with `'use client'`. Everything that file imports belongs to the browser's part as well, so put the line as far down as you can, on the button instead of the page.

A Client Component can still show a Server Component that it receives as `children`. What counts is which file imports which, not which component is inside the other. Props that go from a Server Component to a Client Component have to be **serializable**, which means that React can send them as data. An ordinary function isn't.

The name "Client Component" is misleading, because Client Components are rendered on the server too, for the first HTML, and then hydrated. Server Components need a framework that supports them, such as Next.js.

## Explain it

Answer out loud before you open the points: **what is hydration, and what causes a mismatch?**

<details>
<summary>What a good answer covers</summary>

- The server sends finished HTML, so people see the page early. It doesn't react to clicks yet.
- Hydration runs the components in the browser, keeps the existing elements, and attaches the event handlers and the state.
- The first render in the browser has to match the server's HTML.
- It doesn't when it depends on the time, on a random number, or on something only the browser knows.
- Give the server what it needs, for example in a cookie, or render the same thing first and change it afterward.
- The cost is JavaScript for the whole page. Server Components send only their result.

</details>
