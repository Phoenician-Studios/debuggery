> A **component** is a JavaScript function that returns a piece of a user interface. React calls it to find out what the page should look like.

A component keeps everything about one part of the page together: what it shows, the data it needs and how it reacts to a click. You can use it in several places, test it on its own, and change it without reading the rest of the page. Pages are made by putting components inside other components.

The code looks like HTML, and it's easy to read it as a template that's filled in once. It's a function, though, and React calls it again whenever its data changes. Much of what surprises people about React follows from that.

A train station has a screen with the next departure. `Departure` describes one train, and `Board` puts it on the page:

```tsx Departure.tsx
export function Departure() {
  const destination = 'Lakeside';
  const minutes = 4;

  return (
    <p>
      <b>{destination}</b> leaves in {minutes} minutes
    </p>
  );
}
```

```tsx Board.tsx
import { Departure } from './Departure';

export function Board() {
  return (
    <main>
      <h1>Departures</h1>
      <Departure />
    </main>
  );
}
```

```tsx hidden
import { html, open } from '../page';
import { Board } from './Board';

await open(<Board />, html);
```

```output
Open the page
  HTML:
    <main>
      <h1>Departures</h1>
      <p><b>Lakeside</b> leaves in 4 minutes</p>
    </main>
```

`<Departure />` is replaced by what the function returned, so the browser only gets ordinary HTML. The other React lessons show their results in the same way: each step a visitor takes, with the page after it. An application starts React once, usually in a file called `main.tsx`, with `createRoot(element).render(<Board />)`.

## What JSX is

The part that looks like HTML is **JSX**, a syntax extension for JavaScript. Browsers don't understand it, so a build tool compiles every tag to a function call. The call returns a plain object, called a **React element**, which describes what you want to see:

```tsx
const element = <h1 className="title">Departures</h1>;

console.log('Type:', element.type);
console.log('Props:', element.props);
```

```output
Type: h1
Props: { className: 'title', children: 'Departures' }
```

Since JSX is JavaScript, a few rules follow:

- **Curly braces hold an expression**, such as `{name}` or `{formatTime(date)}`. An `if` is a statement, so it can't go inside. React escapes the text you put there, so a name that contains `<script>` shows up as text and never runs.
- **Attributes have JavaScript names.** It's `className` and `htmlFor`, because `class` and `for` are reserved words, and `onClick` with a capital letter.
- **JSX has a single root element.** To return several elements side by side, wrap them in `<>…</>`, called a **fragment**, which adds nothing to the page.
- **Capital letters matter.** `<Departure />` is your component, and `<departure />` would be an unknown HTML tag.

## From elements to the page

Without a library, you change a page step by step: find the paragraph, replace its text, remove the old button. The more a page can do, the harder it gets to know which steps bring it from one situation to the next. In React, you write down how the page looks for the current data, and React works out the steps. That approach is called **declarative**.

React does it in two phases:

1. **Rendering** means that React calls your components and gets a new set of elements. People often call these objects the **virtual DOM**.
2. Then it compares them with the elements from last time, which is called **reconciliation**, and changes only what's different on the page. When 4 minutes become 3, React replaces that one piece of text. The heading, the scroll position and whatever someone has typed into a field stay as they are.

React decides when to call a component, and it may do so more often than you expect. That's why a component has to be **pure**: with the same input it returns the same result, and it changes nothing outside itself. Sending a request or starting a timer doesn't belong in the body of the function. [Effects](/lessons/react-effects) shows where it goes.

## Explain it

Answer out loud before you open the points: **what is JSX, and what happens to it?**

<details>
<summary>What a good answer covers</summary>

- A syntax extension that lets you write elements in JavaScript in a way that looks like HTML. Browsers don't understand it.
- A build tool compiles it to function calls that return React elements, which are plain objects.
- React compares those with the previous ones and updates only the parts of the page that changed.
- Expressions go in curly braces, and attributes use JavaScript names such as `className`.
- Text in curly braces is escaped, so input that contains HTML shows up as text and doesn't run.

</details>
