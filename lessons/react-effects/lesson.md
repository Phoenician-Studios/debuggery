> An **effect** is code that React runs after it has updated the page, to keep something outside React in sync with the component, such as a timer, a subscription or a request to a server.

A component's function should only work out what the page looks like. React may call it many times, so opening a connection in there would open one on every render. `useEffect` is the place for that code. It also has to say how to undo what it started, because a page that never closes its connections keeps receiving updates for things that nobody is looking at.

An online editor shows who else has a document open. While someone looks at a document, the page holds a connection for it. `connect` opens the connection and returns a function that closes it.

```tsx DocumentPage.tsx
import { useEffect } from 'react';
import { connect } from './presence';

export function DocumentPage({ name, zoom }: { name: string; zoom: number }) {
  useEffect(() => {
    console.log(`open the connection for ${name}`);
    const disconnect = connect(name);
    return () => {
      console.log(`close the connection for ${name}`);
      disconnect();
    };
  }, [name]);

  return (
    <h1>
      {name}, {zoom}%
    </h1>
  );
}
```

```tsx Editor.tsx
import { useState } from 'react';
import { DocumentPage } from './DocumentPage';

export function Editor() {
  const [name, setName] = useState('Budget');
  const [zoom, setZoom] = useState(100);

  return (
    <>
      <button onClick={() => setZoom(zoom + 25)}>Zoom in</button>
      <button onClick={() => setName('Roadmap')}>Open the roadmap</button>
      <DocumentPage name={name} zoom={zoom} />
    </>
  );
}
```

```tsx hidden presence.ts
export const connect = (_name: string) => () => {};
```

```tsx hidden
import { open } from '../page';
import { Editor } from './Editor';

const page = await open(<Editor />);
await page.click('Zoom in');
await page.click('Open the roadmap');
await page.leave();
```

```output
Open the page
  Console: open the connection for Budget
  Page:
    [Zoom in] [Open the roadmap]
    Budget, 100%
Click "Zoom in"
  Page: Budget, 125%
Click "Open the roadmap"
  Console: close the connection for Budget
  Console: open the connection for Roadmap
  Page: Roadmap, 125%
Leave the page
  Console: close the connection for Roadmap
```

The array at the end lists the values that the effect uses, which are its **dependencies**. The function that the effect returns is its **cleanup function**. When a dependency has changed, React runs the cleanup function first and then the effect again.

"Zoom in" rendered `DocumentPage` again too, but the name was the same, so the connection stayed open. For the roadmap, React closed the old connection before it opened the new one. Leaving the page closed the last one.

- `[name]` runs the effect when the component is added to the page, which is called mounting, and again whenever `name` has changed.
- `[]` runs it only when the component mounts. The cleanup runs when it's removed, or unmounts.
- Without an array, it runs after every render, which is rarely what you want.

While you develop, `StrictMode` runs each new effect, cleans it up and runs it again. If that breaks something, the cleanup function is missing or doesn't undo everything.

## List every value that the effect uses

An effect that leaves out a value goes on using the one from an old render. That's called a **stale closure**, because the function still holds the variables of the render that created it.

This editor saves a note when someone presses Ctrl+S. The parent passes in `onSave`, which would send the text to a server. In this example, it only logs what it gets.

```tsx NoteEditor.tsx
import { useEffect, useState } from 'react';

export function NoteEditor({ onSave }: { onSave: (text: string) => void }) {
  const [text, setText] = useState('Call the supplier');

  useEffect(() => {
    const saveOnShortcut = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.key !== 's') return;
      event.preventDefault();
      onSave(text);
    };
    window.addEventListener('keydown', saveOnShortcut);
    return () => window.removeEventListener('keydown', saveOnShortcut);
  }, []);

  return (
    <label>
      Note <textarea value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}
```

```tsx hidden
import { open } from '../page';
import { NoteEditor } from './NoteEditor';

const save = (text: string) => console.log(`saved "${text}"`);
const page = await open(<NoteEditor onSave={save} />);
await page.type('Call the supplier on Monday', 'Note');
await page.shortcut('s');
```

```output
Open the page
  Page: Note "Call the supplier"
Type "Call the supplier on Monday" into "Note"
  Page: Note "Call the supplier on Monday"
Press Ctrl+S
  Console: saved "Call the supplier"
  Page: (no change)
```

The page shows the new text, and the old one was saved. The effect ran once, after the first render, and its listener only knows the `text` of that render. With both values in the array, every change gets a listener that knows the current text:

```diff NoteEditor.tsx
-  }, []);
+  }, [text, onSave]);
```

```output
Open the page
  Page: Note "Call the supplier"
Type "Call the supplier on Monday" into "Note"
  Page: Note "Call the supplier on Monday"
Press Ctrl+S
  Console: saved "Call the supplier on Monday"
  Page: (no change)
```

The lint rule `react-hooks/exhaustive-deps` reports a missing value like this one. Switching the rule off hides the report and leaves the bug.

## Ignore responses that come too late

When an effect loads something for a prop, the prop can change before the response arrives. Then two requests are on their way, and the page shows whichever response comes last. That's a race condition.

In a warehouse, a screen shows where the selected order has to go. `fetchCity` asks the server for the city, which takes 300 ms for order 17 and 100 ms for order 18.

```tsx Destination.tsx
import { useEffect, useState } from 'react';
import { fetchCity } from './orders';

export function Destination({ order }: { order: string }) {
  const [city, setCity] = useState<string>();

  useEffect(() => {
    fetchCity(order).then(setCity);
  }, [order]);

  return <p>{city ? `${order} goes to ${city}` : `Looking up ${order}`}</p>;
}
```

```tsx Orders.tsx
import { useState } from 'react';
import { Destination } from './Destination';

export function Orders() {
  const [order, setOrder] = useState('Order 17');

  return (
    <>
      <button onClick={() => setOrder('Order 17')}>Order 17</button>
      <button onClick={() => setOrder('Order 18')}>Order 18</button>
      <Destination order={order} />
    </>
  );
}
```

```tsx hidden orders.ts
const orders: Record<string, { city: string; ms: number }> = {
  'Order 17': { city: 'Oslo', ms: 300 },
  'Order 18': { city: 'Lisbon', ms: 100 },
};

export function fetchCity(order: string): Promise<string> {
  const { city, ms } = orders[order] ?? { city: '', ms: 0 };
  return new Promise((resolve) => setTimeout(() => resolve(city), ms));
}
```

```tsx hidden
import { open } from '../page';
import { Orders } from './Orders';

const page = await open(<Orders />);
await page.click('Order 18');
await page.wait(100);
await page.wait(200);
```

```output
Open the page
  Page:
    [Order 17] [Order 18]
    Looking up Order 17
Click "Order 18"
  Page: Looking up Order 18
Wait 100 ms
  Page: Order 18 goes to Lisbon
Wait 200 ms
  Page: Order 18 goes to Oslo
```

Order 18 is about to go to Oslo, because the response for order 17 came last and replaced the right one. Two things are missing. The cleanup function has to mark the old request as out of date, and the component has to remember which order its city belongs to:

```diff Destination.tsx
-  const [city, setCity] = useState<string>();
+  const [found, setFound] = useState<{ order: string; city: string }>();

   useEffect(() => {
-    fetchCity(order).then(setCity);
+    let isCurrent = true;
+    fetchCity(order).then((city) => {
+      if (isCurrent) setFound({ order, city });
+    });
+    return () => {
+      isCurrent = false;
+    };
   }, [order]);

-  return <p>{city ? `${order} goes to ${city}` : `Looking up ${order}`}</p>;
+  if (found?.order !== order) return <p>Looking up {order}</p>;
+  return (
+    <p>
+      {order} goes to {found.city}
+    </p>
+  );
```

```output
Open the page
  Page:
    [Order 17] [Order 18]
    Looking up Order 17
Click "Order 18"
  Page: Looking up Order 18
Wait 100 ms
  Page: Order 18 goes to Lisbon
Wait 200 ms
  Page: (no change)
```

Every run of the effect has an `isCurrent` of its own, so the cleanup function only switches off the request that belongs to it. Because the order is stored with its city, the page never shows the previous city under the next order while it waits. In a real project, a library such as TanStack Query usually does this for you, and handles errors, retries and caching as well.

## When you don't need an effect

- **To work something out from props or state**, do it while rendering. An effect that sets state makes React render twice, the first time with the old value.
- **To respond to a click**, do it in the event handler. An effect only knows that something has changed, while the handler knows what the person did.
- **To reset a form when the selected person changes**, give the form a `key`. The [lesson about keys](/lessons/react-keys) shows how.

## Explain it

Answer out loud before you open the points: **when does an effect run, and what is its cleanup for?**

<details>
<summary>What a good answer covers</summary>

- It runs after React has updated the page, the first time and whenever a dependency has changed.
- The cleanup runs before the effect runs again and when the component unmounts.
- It stops what the effect started: a timer, a subscription, a request whose response is no longer wanted.
- A missing dependency leaves the effect with a value from an old render.
- Values that can be worked out while rendering, and answers to a click, don't need an effect.

</details>
