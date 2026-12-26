> **State** is data that a component remembers between renders. When you change it with its **setter**, React renders the component again with the new value, which is called a **re-render**.

An ordinary variable can't do this. React calls the component's function again for every render, so a variable inside it starts from the beginning each time, and React wouldn't know that it had changed.

What makes state hard is that setting it doesn't change anything in the code that's running. Each render works with the values it was given, like a snapshot, and the new value only exists in the next one. Most surprises with state come from code that reads an old snapshot.

This button counts the likes of a photo and logs what it sees along the way:

```tsx LikeButton.tsx
import { useState } from 'react';

export function LikeButton() {
  const [likes, setLikes] = useState(0);
  console.log(`rendering with ${likes}`);

  function addLike() {
    setLikes(likes + 1);
    console.log(`after the setter, likes is ${likes}`);
  }

  return <button onClick={addLike}>{likes} likes</button>;
}
```

```tsx hidden
import { open } from '../page';
import { LikeButton } from './LikeButton';

const page = await open(<LikeButton />);
await page.click('0 likes');
```

```output
Open the page
  Console: rendering with 0
  Page: [0 likes]
Click "0 likes"
  Console: after the setter, likes is 0
  Console: rendering with 1
  Page: [1 likes]
```

`setLikes` asks React to call `LikeButton` again with 1. The call that's still running keeps its own `likes`, which is 0 to the end. If the handler needs the new number, put it in a variable first: `const next = likes + 1`.

React waits until the handler has finished before it renders. A handler that sets three pieces of state therefore causes one render, not three. This is called **batching**.

## When the new value depends on the old one

The snapshot matters most in code that takes a while, because the page can render many times before the code is done. In this app, people upload the photos of a trip, and `upload` sends one of them to the server:

```tsx Uploader.tsx
import { useState } from 'react';
import { upload } from './api';

export function Uploader({ photos }: { photos: string[] }) {
  const [done, setDone] = useState(0);

  async function uploadAll() {
    for (const photo of photos) {
      await upload(photo);
      setDone(done + 1);
    }
  }

  return (
    <>
      <p>
        Uploaded {done} of {photos.length}
      </p>
      <button onClick={uploadAll}>Upload all</button>
    </>
  );
}
```

```tsx hidden api.ts
import { sent } from '../page';

export async function upload(photo: string): Promise<void> {
  sent(`POST /photos/${photo}`);
}
```

```tsx hidden
import { open } from '../page';
import { Uploader } from './Uploader';

const page = await open(<Uploader photos={['beach.jpg', 'boat.jpg', 'dinner.jpg']} />);
await page.click('Upload all');
```

```output
Open the page
  Page:
    Uploaded 0 of 3
    [Upload all]
Click "Upload all"
  Request: POST /photos/beach.jpg
  Request: POST /photos/boat.jpg
  Request: POST /photos/dinner.jpg
  Page: Uploaded 1 of 3
```

All three photos were sent, and the page says that one was. The loop belongs to the render in which `done` was 0, so it set 0 + 1 three times. The same happens when a handler calls `setDone(done + 1)` three times in a row.

Pass a function to the setter instead. It's called an **updater function**, and React calls it with the latest value:

```diff Uploader.tsx
-      setDone(done + 1);
+      setDone((current) => current + 1);
```

```output
Open the page
  Page:
    Uploaded 0 of 3
    [Upload all]
Click "Upload all"
  Request: POST /photos/beach.jpg
  Request: POST /photos/boat.jpg
  Request: POST /photos/dinner.jpg
  Page: Uploaded 3 of 3
```

## Replace objects and arrays, don't change them

React compares the new state with the old one using `Object.is`. If you change an array and set it again, both are the same array, so React sees no change. That's why state has to be treated as **immutable**: you never change the object, you replace it with a new one.

A trip planner lets people add a stop to their route:

```tsx Route.tsx
import { useState } from 'react';

export function Route() {
  const [stops, setStops] = useState(['Lakeside', 'Old Mill']);

  function addHarbor() {
    stops.push('Harbor');
    setStops(stops);
  }

  return (
    <>
      <p>{stops.join(', ')}</p>
      <button onClick={addHarbor}>Add Harbor</button>
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Route } from './Route';

const page = await open(<Route />);
await page.click('Add Harbor');
```

```output
Open the page
  Page:
    Lakeside, Old Mill
    [Add Harbor]
Click "Add Harbor"
  Page: (no change)
```

Harbor is in the array, but the page doesn't show it. It would appear as soon as something else makes `Route` render, which is why a bug like this seems to come and go. The spread syntax makes a new array, and so do `map` and `filter`:

```diff Route.tsx
-    stops.push('Harbor');
-    setStops(stops);
+    setStops([...stops, 'Harbor']);
```

```output
Open the page
  Page:
    Lakeside, Old Mill
    [Add Harbor]
Click "Add Harbor"
  Page: Lakeside, Old Mill, Harbor
```

## Keep as little state as you can

Each piece of state is something that your code has to keep up to date. Two habits keep the number small:

- **Calculate what you can.** The number of stops is `stops.length`, so it doesn't need state of its own. A value like that is called **derived**. If you store it as well, the two can disagree.
- **Keep shared state in one place.** When two components need the same value, move it up to the closest parent they have in common and pass it down as a prop. This is called **lifting state up**.

## Explain it

Answer out loud before you open the points: **why does `setCount(count + 1)` three times in one handler add only one?**

<details>
<summary>What a good answer covers</summary>

- Each render has its own fixed `count`. All three calls read the same number.
- The setter doesn't change that variable. It asks for another render with a new value.
- React batches the three calls and renders once, after the handler.
- `setCount((current) => current + 1)` works, because each updater gets the result of the one before.

</details>
