> An **event handler** is a function that you pass to an element, such as `onClick={save}`, and that React calls when the event happens. **Conditional rendering** is returning different elements depending on the data.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Details() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? 'Hide' : 'Show'} stops</button>
      {isOpen && <p>Lakeside, Old Mill, Harbor</p>}
    </>
  );
}

const { container } = render(<Details />);
console.log(container.innerHTML);
fireEvent.click(screen.getByRole('button'));
console.log(container.innerHTML);
```

```output
<button>Show stops</button>
<button>Hide stops</button><p>Lakeside, Old Mill, Harbor</p>
```

`fireEvent.click` stands in for a person's click. The handler changes the state, React calls `Details` again, and this time it returns the paragraph as well.

## Pass the function, don't call it

`onClick={save}` hands React a function for later. `onClick={save()}` calls it now, while rendering, and hands over what it returned. If `save` changes state, that causes another render, which calls it again, until React stops with "Too many re-renders".

When the handler needs a value, wrap the call in a function of its own.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';

function Stops({ names }: { names: string[] }) {
  const choose = (name: string) => console.log(`chose ${name}`);
  return names.map((name) => (
    <button key={name} onClick={() => choose(name)}>
      {name}
    </button>
  ));
}

render(<Stops names={['Old Mill', 'Harbor']} />);
console.log('rendered');
fireEvent.click(screen.getByText('Harbor'));
```

```output
rendered
chose Harbor
```

React passes an event object to the handler. `event.preventDefault()` stops what the browser would do by itself, such as loading a new page when a form is sent. `event.stopPropagation()` keeps the event from reaching the handlers of the elements around it.

## Three ways to choose

- `isOpen ? <Stops /> : <Hint />` shows one or the other.
- `isOpen && <Stops />` shows something or nothing.
- An `if` with a `return` of its own, before the main one, suits a whole different screen, such as "Loading".

`null`, `undefined` and `false` show nothing. The number 0 does show, and that causes a small bug that nearly everyone writes once.

```tsx
import { render } from '@testing-library/react';

function Messages({ count }: { count: number }) {
  return (
    <>
      <div>{count && <b>{count} new</b>}</div>
      <div>{count > 0 && <b>{count} new</b>}</div>
    </>
  );
}

const { container } = render(<Messages count={0} />);
console.log(container.innerHTML);
```

```output
<div>0</div><div></div>
```

`0 && …` gives 0, not `false`, so a 0 appears on the page. Put a real yes-or-no question on the left of `&&`.

## Explain it

Answer out loud before you open the points: **what's the difference between `onClick={save}` and `onClick={save()}`?**

<details>
<summary>What a good answer covers</summary>

- The first passes the function, and React calls it on each click.
- The second calls it during every render and passes its result.
- If it sets state, that leads to an endless loop of renders, which React stops with an error.
- To pass an argument, use `onClick={() => save(id)}`.
- Side effects such as saving belong in handlers, because rendering should change nothing.

</details>
