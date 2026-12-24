> **Server-side rendering** (SSR) is making a page's HTML on the server, so that the browser can show it before any JavaScript has run. **Hydration** is what makes that HTML interactive: React runs in the browser and attaches itself to the elements that are already there.

A React app without a server sends a nearly empty page and a script. The browser downloads the script, runs it, loads the data and only then has something to show. That's **client-side rendering** (CSR).

## From HTML to a page that works

React can turn a component into text, which a server sends as part of the page. The example does both halves in one file.

```tsx
import { act, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

function Likes({ count }: { count: number }) {
  const [likes, setLikes] = useState(count);
  return <button onClick={() => setLikes(likes + 1)}>{`Likes: ${likes}`}</button>;
}

// On the server.
const html = renderToString(<Likes count={4} />);
console.log(html);

// In the browser, before React has started.
const container = document.body.appendChild(document.createElement('div'));
container.innerHTML = html;
const button = screen.getByRole('button');
fireEvent.click(button);
console.log('before hydration:', button.textContent);

await act(async () => hydrateRoot(container, <Likes count={4} />));
fireEvent.click(button);
console.log('after hydration:', button.textContent);
console.log('the same button:', button === screen.getByRole('button'));
```

```output
<button>Likes: 4</button>
before hydration: Likes: 4
after hydration: Likes: 5
the same button: true
```

`renderToString` returns the whole page at once. Real servers use a function that streams, such as `renderToPipeableStream`, or leave it to a framework.

The HTML has no trace of `onClick`, because a function can't be sent as text. So the first click did nothing. Hydration ran the component again in the browser, kept the button and connected the handler.

That's the weak spot of server-side rendering. The page looks ready before it is, and everything it needs for hydration still has to be downloaded and run. Effects don't run on the server at all, only in the browser after hydration.

## Both sides have to agree

React expects the first render in the browser to give exactly the HTML that the server sent. If it doesn't, that's a **hydration mismatch**.

```tsx
import { act } from '@testing-library/react';
import { useEffect, useState, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

let isOnServer = true;

function Careless() {
  return <p>{isOnServer ? 'Welcome' : 'Welcome back, Ana'}</p>;
}

function Careful() {
  const [name, setName] = useState('');
  useEffect(() => setName('Ana'), []);
  return <p>{name ? `Welcome back, ${name}` : 'Welcome'}</p>;
}

async function visit(page: ReactNode) {
  isOnServer = true;
  const container = document.createElement('div');
  container.innerHTML = renderToString(page);
  const sent = container.firstChild;

  isOnServer = false;
  let hasMismatch = false;
  const onRecoverableError = () => (hasMismatch = true);
  await act(async () => hydrateRoot(container, page, { onRecoverableError }));
  console.log(container.textContent);
  console.log('  mismatch:', hasMismatch, '- kept the HTML:', sent === container.firstChild);
}

await visit(<Careless />);
await visit(<Careful />);
```

```output
Welcome back, Ana
  mismatch: true - kept the HTML: false
Welcome back, Ana
  mismatch: false - kept the HTML: true
```

Both end with the same text. In the first, React threw the server's HTML away and rendered again, so the work on the server was wasted. It does that up to the nearest `Suspense`, and the rest of the page stays.

If only an attribute differs, such as a class, React keeps the server's value and the page stays wrong. It says so in the console, and only in development. So treat every mismatch as a bug.

These are the usual causes:

- The time, a random number, or a date in the visitor's own time zone or language.
- `typeof window !== 'undefined'` in the code that renders.
- Something only the browser knows, such as `localStorage` or the width of the window.
- HTML that isn't valid, such as a `<div>` inside a `<p>`. The browser repairs it, and then it's no longer what React expects.

`Careful` renders what the server rendered first, and changes it in an effect. The visitor may see the change. For one text that always differs, such as a time, `suppressHydrationWarning` tells React to keep the server's text. If the server can know the answer, let it: a [cookie](/#/lessons/cookies) arrives with the request and `localStorage` doesn't. For a part that makes no sense on the server, such as a map, React 19.3 has `use(browser())`. The server then sends the fallback of the nearest `Suspense` instead.

## Where to make the HTML

| Way                              | Made               | The price                              |
| -------------------------------- | ------------------ | -------------------------------------- |
| Client-side rendering            | In the browser     | An empty page until the script has run |
| Server-side rendering            | For each request   | A server that works on every visit     |
| **Static site generation** (SSG) | Once, in the build | A change needs a new build             |

Client-side rendering suits tools behind a sign-in, server-side rendering suits pages that differ for each visitor, and static generation suits articles and documentation.

Interviewers use the names of the [measurements](/#/lessons/browser-rendering) here. HTML from a server improves **First Contentful Paint** (FCP), the moment when the first text or image shows. The work of hydration can make **Interaction to Next Paint** (INP) worse, which is how long the slowest click or key press takes to show.

A static page is the fastest of the three, because a CDN can send it from nearby. Frameworks also mix them. Next.js can make a static page again after a set time, which it calls **incremental static regeneration**.

People often name search engines as the reason for rendering on the server. Google does run JavaScript, but later than it reads the HTML. Many other programs, such as those that show a preview of a link, don't run it at all.

With **streaming**, the server doesn't wait for the slowest part. It sends the page with the fallback of each `Suspense`, and the rest as soon as it's ready.

## Server Components

Hydration has a cost: the code of every component goes to the browser, even of one that only shows text. A **Server Component** avoids that. It runs only on the server or during the build, and the browser gets its result and not its code. It can read from the database directly, and it can be an `async` function.

It can't use state, effects or event handlers. For those you need a **Client Component**, in a file that starts with `'use client'`. That line marks where the browser's part begins, and everything the file imports belongs to it too. So put it as far down as you can: on the button, not on the page.

The border follows imports, not nesting. A Client Component can show a Server Component that it gets as `children`. Props that cross the border have to be **serializable**, which means React can send them as data. An ordinary function isn't.

The name "Client Component" misleads people. Client Components are rendered on the server as well, for the first HTML, and then hydrated. Server Components need a framework that supports them, such as Next.js.

## Explain it

Answer out loud before you open the points: **what is hydration, and what causes a mismatch?**

<details>
<summary>What a good answer covers</summary>

- The server sends finished HTML, so people see the page early. It doesn't react to clicks yet.
- Hydration runs the components in the browser, keeps the existing elements, and attaches the event handlers and the state.
- The first render in the browser has to match the server's HTML.
- It doesn't when it depends on the time, on a random number, or on something only the browser knows.
- Render the same thing first and change it in an effect, or give the server what it needs, for example in a cookie.
- The cost is JavaScript for the whole page. Server Components send only their result.

</details>
