> A **form action** is a function you give to a `<form>`. When the person submits, React calls it with a `FormData` object that holds the value of every field with a `name`.

For most forms you don't need state for every field, because the browser already remembers what's typed.

`useActionState` keeps the last answer and tells you while one is on its way. You give it your function and the first message, and get back three things: the latest message, the action for the form, and whether it's busy.

```tsx
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useActionState } from 'react';

// Stands in for a server whose answers we send by hand.
let answer: (problem: string | null) => void = () => {};
const saveOnServer = (email: string) => {
  console.log(`sending ${email}`);
  return new Promise<string | null>((resolve) => (answer = resolve));
};

async function subscribe(_last: string | null, form: FormData): Promise<string | null> {
  const email = String(form.get('email'));
  if (!email.includes('@')) return 'That needs an @';
  return (await saveOnServer(email)) ?? 'Thank you!';
}

function Newsletter() {
  const [message, submit, isSending] = useActionState(subscribe, null);
  return (
    <form action={submit}>
      <label>
        Email <input name="email" />
      </label>
      <button disabled={isSending}>{isSending ? 'Sending' : 'Subscribe'}</button>
      <p role="status">{message}</p>
    </form>
  );
}

render(<Newsletter />);
const show = () =>
  console.log(
    `[${screen.getByRole('button').textContent}] ${screen.getByRole('status').textContent}`,
  );
const send = (email: string) =>
  act(async () => {
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
    fireEvent.click(screen.getByRole('button'));
  });

await send('ana');
show();
await send('ana@example.com');
show();
await act(async () => answer(null));
show();
```

```output
[Subscribe] That needs an @
sending ana@example.com
[Sending] That needs an @
[Subscribe] Thank you!
```

- `isSending` disables the button, so an impatient double click sends one request.
- `role="status"` makes a screen reader say the message when it changes.
- After an action, React resets the fields that it doesn't control. To keep what somebody typed when there's an error, return it with the message and pass it as `defaultValue`.

The check for an `@` saves a trip. The server has to check everything again, because anyone can send a request without your form.

## When a field needs state

Use `value` with `onChange` when the screen has to react to every key: a live preview, a counter, a button that wakes up. Then React decides what's in the field, and it's called a **controlled** input. One that keeps its own value is **uncontrolled**. A controlled input must get a string from the start. If `value` is `undefined` at first, React leaves the field to the browser, and later warns that it changed from uncontrolled to controlled.

## Show it before it's saved

A like button that waits for the server feels broken. Showing the result you expect before the server has answered is called an **optimistic update**. `useOptimistic` does that until the real state arrives. If the request fails, the screen goes back by itself. `startTransition` tells React which work to wait for: once the function inside it is done, the pretend value is dropped.

```tsx
import { act, fireEvent, render, screen } from '@testing-library/react';
import { startTransition, useOptimistic, useState } from 'react';

let finish: (worked: boolean) => void = () => {};
const likeOnServer = () => new Promise<boolean>((resolve) => (finish = resolve));

function LikeButton() {
  const [likes, setLikes] = useState(7);
  const [shown, addLike] = useOptimistic(likes, (current: number) => current + 1);

  function handleClick() {
    startTransition(async () => {
      addLike(undefined);
      const worked = await likeOnServer();
      if (worked) startTransition(() => setLikes((current) => current + 1));
    });
  }
  return <button onClick={handleClick}>{shown}</button>;
}

render(<LikeButton />);
const button = screen.getByRole('button');
for (const worked of [true, false]) {
  await act(async () => void fireEvent.click(button));
  console.log(`clicked: ${button.textContent}`);
  await act(async () => finish(worked));
  console.log(`server said ${worked ? 'yes' : 'no'}: ${button.textContent}`);
}
```

```output
clicked: 8
server said yes: 8
clicked: 9
server said no: 8
```

Tell people when it went back, or they'll think they imagined the click. And don't use it for things that must be true, such as a payment.

## Explain it

Answer out loud before you open the points: **what's the difference between a controlled and an uncontrolled input?**

<details>
<summary>What a good answer covers</summary>

- A controlled input gets its `value` from state, and `onChange` updates that state. React decides what's in the field.
- An uncontrolled input keeps its own value, and you read it when the form is submitted, for example from `FormData`.
- Use a controlled one when the screen has to react to every key, such as a preview or a counter.
- Otherwise uncontrolled is less code.
- Don't start a controlled input with `undefined`, or React treats it as uncontrolled at first.

</details>
