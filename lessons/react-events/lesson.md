> An **event handler** is a function that you pass to an element, such as `onClick={save}`, and that React calls when the event happens. **Conditional rendering** is the technique in which a component returns different elements depending on its data.

The two belong together. A handler rarely changes the page itself. It changes the component's state, and when React calls the component again, the component returns something else.

Rail passengers want to see the stops of a connection only when they ask for them:

```tsx Stops.tsx
import { useState } from 'react';

export function Stops() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? 'Hide stops' : 'Show stops'}</button>
      {isOpen && <p>Lakeside, Old Mill, Harbor</p>}
    </>
  );
}
```

```tsx hidden
import { open } from '../page';
import { Stops } from './Stops';

const page = await open(<Stops />);
await page.click('Show stops');
await page.click('Hide stops');
```

```output
Open the page
  Page: [Show stops]
Click "Show stops"
  Page:
    [Hide stops]
    Lakeside, Old Mill, Harbor
Click "Hide stops"
  Page: [Show stops]
```

Nothing in this code adds or removes a paragraph. The click changes `isOpen`, React calls `Stops` again, and the paragraph is part of the result or it isn't.

## Pass the function, don't call it

`onClick={save}` gives React a function to call later. `onClick={save()}` calls it right away, during the render, and passes on whatever it returned. The difference is two characters, and the results are confusing: `save` runs when the page opens, and the click does nothing. If `save` sets state, that causes another render, which calls `save` again, until React stops with the error "Too many re-renders".

When the handler needs a value, wrap the call in an arrow function. A museum's audio guide asks visitors for their language:

```tsx LanguagePicker.tsx
const languages = ['Deutsch', 'English', 'Español'];

export function LanguagePicker({ onPick }: { onPick: (language: string) => void }) {
  return languages.map((language) => (
    <button key={language} onClick={() => onPick(language)}>
      {language}
    </button>
  ));
}
```

```tsx hidden
import { open } from '../page';
import { LanguagePicker } from './LanguagePicker';

const page = await open(
  <LanguagePicker onPick={(language) => console.log(`start the guide in ${language}`)} />,
);
await page.click('Español');
```

```output
Open the page
  Page: [Deutsch] [English] [Español]
Click "Español"
  Console: start the guide in Español
  Page: (no change)
```

React calls the arrow function on each click, and only then does it call `onPick`, with the language of that button.

React also passes an event object to every handler. `event.preventDefault()` stops what the browser would do by itself, such as loading a new page when a form is submitted. `event.stopPropagation()` keeps the event from reaching the handlers of the elements around it.

## Three ways to choose

- `isOpen ? <Stops /> : <Hint />` shows one or the other.
- `isOpen && <Stops />` shows something or nothing.
- An `if` with its own `return`, before the main one, suits a screen that looks completely different, such as "Loading".

`null`, `undefined`, `true` and `false` show nothing on the page. The number 0 does, and that matters for `&&`. This app greets people with the number of new messages, and someone has none:

```tsx NewMessages.tsx
export function NewMessages({ count }: { count: number }) {
  return (
    <main>
      <h1>Welcome back</h1>
      {count && <p>{count} new messages</p>}
    </main>
  );
}
```

```tsx hidden
import { open } from '../page';
import { NewMessages } from './NewMessages';

await open(<NewMessages count={0} />);
```

```output
Open the page
  Page:
    Welcome back
    0
```

In JavaScript, `0 && …` results in 0, not in `false`, so a 0 appears under the heading. Put a comparison on the left of `&&`, because its result is always `true` or `false`:

```diff NewMessages.tsx
-      {count && <p>{count} new messages</p>}
+      {count > 0 && <p>{count} new messages</p>}
```

```output
Open the page
  Page: Welcome back
```

## Explain it

Answer out loud before you open the points: **what's the difference between `onClick={save}` and `onClick={save()}`?**

<details>
<summary>What a good answer covers</summary>

- The first passes the function, and React calls it on each click.
- The second calls it during every render and passes its result.
- If it sets state, that leads to an endless loop of renders, which React stops with an error.
- To pass an argument, use `onClick={() => save(id)}`.
- Saving belongs in a handler anyway, because rendering should change nothing outside the component.

</details>
