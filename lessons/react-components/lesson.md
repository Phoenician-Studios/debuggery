> A **component** is a JavaScript function that returns a piece of the user interface. React calls it to find out what should be on the screen.

You build a page out of components, the way you build a program out of functions: a `Button` inside a `SearchBox` inside a `Page`.

```tsx
import { render } from '@testing-library/react';

function Station() {
  const name = 'Lakeside';
  const minutes = 4;
  return (
    <section>
      <h2>{name}</h2>
      <p>Next train in {minutes} minutes</p>
    </section>
  );
}

const { container } = render(<Station />);
console.log(container.innerHTML);
```

```output
<section><h2>Lakeside</h2><p>Next train in 4 minutes</p></section>
```

The examples in these lessons run without a browser window. `render`, from Testing Library, puts a component on a page in memory, and `container.innerHTML` shows the HTML that came out. In an app, `createRoot(element).render(<App />)` does that job.

## What JSX is

The part that looks like HTML is **JSX**, an extension of JavaScript's syntax. A build tool turns each tag into a function call that returns an ordinary object, called a **React element**. It describes what you want to see.

```tsx
const element = <h2 className="title">Lakeside</h2>;

console.log(element.type);
console.log(element.props);
```

```output
h2
{ className: 'title', children: 'Lakeside' }
```

Since JSX is JavaScript, a few rules follow:

- **Curly braces** hold any expression: `{name}`, `{minutes * 60}`, `{formatTime(date)}`. An `if` isn't an expression, so it can't go inside.
- **Names come from JavaScript.** It's `className` and `htmlFor`, because `class` and `for` already mean something else, and `onClick` with a capital.
- **One element comes back.** To return several side by side, wrap them in `<>…</>`, a **fragment**, which adds nothing to the page.
- **Capitals matter.** `<Station />` is your component. `<station />` would be an unknown HTML tag.

## You say what, React does the how

Without React, you'd write the steps: find the paragraph, change its text, remove the old button. With React, you describe how the screen looks for the current data, and React works out the steps. That's what **declarative** means.

```tsx
import { render } from '@testing-library/react';

function Board({ minutes }: { minutes: number }) {
  return (
    <p>
      <b>Lakeside</b> in {minutes} minutes
    </p>
  );
}

const { container, rerender } = render(<Board minutes={4} />);
const name = container.querySelector('b');

rerender(<Board minutes={3} />);
console.log(container.textContent);
console.log(name === container.querySelector('b'));
```

```output
Lakeside in 3 minutes
true
```

**Rendering** means that React calls your components. It then compares the new elements with the ones from last time, and changes only what's different on the page. The `<b>` is still the same one, because nothing about it changed. The description that React compares is often called the **virtual DOM**, and the comparison is **reconciliation**.

React may call a component many times, so a component should be **pure**: the same input gives the same result, and it changes nothing outside itself. Loading data or starting a timer doesn't belong in the function's body.

## Explain it

Answer out loud before you open the points: **what is JSX, and what happens to it?**

<details>
<summary>What a good answer covers</summary>

- A syntax that lets you write elements in JavaScript in a way that looks like HTML. Browsers don't understand it.
- A build tool turns it into function calls that return React elements, which are plain objects.
- React compares those with the previous ones and updates only the parts of the page that changed.
- Expressions go in curly braces, and attributes use JavaScript names such as `className`.
- Text in curly braces is escaped, so input that contains HTML shows up as text and doesn't run.

</details>
