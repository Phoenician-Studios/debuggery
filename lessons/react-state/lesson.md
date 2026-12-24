> **State** is data that a component remembers between renders. Changing it with its setter makes React render the component again with the new value.

A component is a function, and rendering means that React calls it to find out what the screen should look like. Each render sees its own fixed values, like a snapshot.

The examples in these lessons use Testing Library to stand in for a person: `render` puts a component on a page and `fireEvent` clicks it.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Likes() {
  const [likes, setLikes] = useState(0);
  console.log(`rendering with ${likes}`);

  function handleClick() {
    setLikes(likes + 1);
    console.log(`in the handler it is still ${likes}`);
  }

  return <button onClick={handleClick}>{likes} likes</button>;
}

render(<Likes />);
fireEvent.click(screen.getByRole('button'));
console.log(screen.getByRole('button').textContent);
```

```output
rendering with 0
in the handler it is still 0
rendering with 1
1 likes
```

`setLikes` doesn't change `likes`. It asks React to call `Likes` again later with a new value. Until then, this call goes on with the number it started with, which is why logging right after a setter confuses so many people.

React waits until the whole handler has run before it renders. If a handler sets three pieces of state, that's one render and not three. This is called **batching**.

## Building on the last value

Three calls to `setLikes(likes + 1)` in one handler add one, because all three read the same snapshot. Pass a function when the new value depends on the old one. It's called an **updater function**, and React gives it the latest value.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Score() {
  const [score, setScore] = useState(0);
  const addThreeWrong = () => {
    setScore(score + 1);
    setScore(score + 1);
    setScore(score + 1);
  };
  const addThree = () => {
    setScore((current) => current + 1);
    setScore((current) => current + 1);
    setScore((current) => current + 1);
  };
  return (
    <>
      <p>{score}</p>
      <button onClick={addThreeWrong}>wrong</button>
      <button onClick={addThree}>right</button>
    </>
  );
}

const { container } = render(<Score />);
const score = () => container.querySelector('p')?.textContent;
fireEvent.click(screen.getByText('wrong'));
console.log(score());
fireEvent.click(screen.getByText('right'));
console.log(score());
```

```output
1
4
```

The same thing happens in timers and after an `await`. By then the snapshot may be old, and the updater still gets the current value.

## Make a new one, don't change the old one

React compares the old and new state with `Object.is`. If you push into an array and set the same array again, it's the same object, so React sees no change and doesn't render again. Treat state as **immutable**: never change the object, always replace it.

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

function Guests() {
  const [names, setNames] = useState(['Ana']);
  return (
    <>
      <p>{names.join(', ')}</p>
      <button
        onClick={() => {
          names.push('Ben');
          setNames(names);
        }}
      >
        push
      </button>
      <button onClick={() => setNames([...names, 'Cleo'])}>copy</button>
    </>
  );
}

const { container } = render(<Guests />);
fireEvent.click(screen.getByText('push'));
console.log(container.querySelector('p')?.textContent);
fireEvent.click(screen.getByText('copy'));
console.log(container.querySelector('p')?.textContent);
```

```output
Ana
Ana, Ben, Cleo
```

Ben was in the array all along, and only appeared when something else caused a render. Bugs like this seem to come and go at random. Use `map`, `filter` and spread, which all make a new array.

## Keep less state

If you can work a value out from props or other state, it's **derived**. Work it out while rendering. A `fullName` kept next to `firstName` and `lastName` is one more thing to forget to update. When two components need the same state, move it up to the closest parent they share and pass it down. This is called **lifting state up**.

## Explain it

Answer out loud before you open the points: **why does `setCount(count + 1)` three times in one handler add only one?**

<details>
<summary>What a good answer covers</summary>

- Each render has its own fixed `count`. All three calls read the same number.
- The setter doesn't change that variable. It asks for another render with a new value.
- React batches the three calls and renders once, after the handler.
- `setCount((current) => current + 1)` works, because each updater gets the result of the one before.

</details>
